require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { DualStore } = require('./store');
const { findMatchesForItem, findAllSmartMatches } = require('./smartMatch');

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'looply_super_secret_change_in_production_2026';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/looply';

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));

const store = new DualStore();
let mongoConnected = false;

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role, email: user.email }, JWT_SECRET, {
    expiresIn: '7d',
  });
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, _id, ...safe } = user;
  return safe;
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = store.data.users.find((u) => u.id === decoded.id);
    if (!user) return res.status(401).json({ error: 'unauthorized' });
    req.user = user;
    next();
  } catch (_err) {
    return res.status(401).json({ error: 'invalid_token' });
  }
}

function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = store.data.users.find((u) => u.id === decoded.id) || null;
    } catch (_err) {
      req.user = null;
    }
  }
  next();
}

function adminMiddleware(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'forbidden' });
  }
  next();
}

function enrichItem(item, userId) {
  const owner = store.data.users.find((u) => u.id === item.ownerId);
  const isFavorite = userId
    ? store.data.favorites.some((f) => f.userId === userId && f.itemId === item.id)
    : false;
  const { _id, ...cleanItem } = item;
  return {
    ...cleanItem,
    isDemo: Boolean(item.isDemo),
    owner: owner ? { id: owner.id, name: owner.name, avatar: owner.avatar, location: owner.location } : null,
    isFavorite,
  };
}

// Health
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    mongoConnected,
    storage: mongoConnected ? 'mongodb' : 'json-fallback',
    totalItems: store.data.items.length,
    demoItems: store.data.items.filter((i) => i.isDemo).length,
    brand: 'LOOPLY',
  });
});

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, confirmPassword, avatar, location } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'missing_fields' });
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return res.status(400).json({ error: 'password_mismatch' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'password_short' });
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (store.data.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({ error: 'email_exists' });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: 'u-' + Date.now(),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'user',
    avatar: avatar || '',
    location: (location || 'Tbilisi').trim(),
    createdAt: new Date().toISOString(),
  };
  await store.addUser(user);
  await store.logActivity('user', `New user registered: ${user.name}`);
  const token = signToken(user);
  res.status(201).json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'missing_fields' });
  }
  const normalizedInput = email.trim().toLowerCase();
  const user = store.data.users.find(
    (u) =>
      u.email.toLowerCase() === normalizedInput ||
      (u.username && u.username.toLowerCase() === normalizedInput)
  );
  if (!user) {
    return res.status(401).json({ error: 'invalid_credentials' });
  }
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    return res.status(401).json({ error: 'invalid_credentials' });
  }
  const token = signToken(user);
  res.json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const { email } = req.body || {};
  if (!email) {
    return res.status(400).json({ error: 'missing_fields' });
  }
  await store.logActivity('auth', `Password reset requested for ${email.trim().toLowerCase()}`);
  res.json({ ok: true, message: 'reset_link_sent' });
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

app.put('/api/auth/me', authMiddleware, async (req, res) => {
  const { name, location, avatar } = req.body || {};
  if (name && name.trim()) {
    req.user.name = name.trim();
    if (req.user.username) req.user.username = name.trim();
  }
  if (location !== undefined) req.user.location = location.trim();
  if (avatar !== undefined) req.user.avatar = avatar;
  await store.updateUser(req.user);
  res.json({ user: sanitizeUser(req.user) });
});

// Items routes
app.get('/api/items', optionalAuth, (req, res) => {
  const { type, category, location, q, condition, mine, origin } = req.query;
  let items = store.data.items.filter((i) => i.status !== 'removed');

  if (mine === 'true' && req.user) {
    items = items.filter((i) => i.ownerId === req.user.id);
  }
  if (origin === 'demo') {
    items = items.filter((i) => Boolean(i.isDemo));
  } else if (origin === 'community') {
    items = items.filter((i) => !i.isDemo);
  }
  if (type && type !== 'all') {
    if (type === 'lost_found') {
      items = items.filter((i) => i.type === 'lost' || i.type === 'found');
    } else {
      items = items.filter((i) => i.type === type);
    }
  }
  if (category && category !== 'all') {
    items = items.filter((i) => i.category === category);
  }
  if (condition && condition !== 'all') {
    items = items.filter((i) => i.condition === condition);
  }
  if (location && location.trim()) {
    const locQuery = location.trim().toLowerCase();
    items = items.filter((i) => (i.location || '').toLowerCase().includes(locQuery));
  }
  if (q && q.trim()) {
    const query = q.trim().toLowerCase();
    items = items.filter(
      (i) =>
        (i.title || '').toLowerCase().includes(query) ||
        (i.description || '').toLowerCase().includes(query) ||
        (i.location || '').toLowerCase().includes(query)
    );
  }

  // Real user listings surface naturally alongside newest timestamps
  items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ items: items.map((i) => enrichItem(i, req.user?.id)) });
});

app.get('/api/items/:id', optionalAuth, (req, res) => {
  const item = store.data.items.find((i) => i.id === req.params.id && i.status !== 'removed');
  if (!item) return res.status(404).json({ error: 'not_found' });
  const matches = findMatchesForItem(item, store.data.items, 30).map((m) => ({
    ...m,
    item: enrichItem(m.item, req.user?.id),
  }));
  res.json({ item: enrichItem(item, req.user?.id), matches });
});

app.post('/api/items', authMiddleware, async (req, res) => {
  const { title, category, type, price, condition, color, location, description, images } =
    req.body || {};
  if (!title || !category || !type || !description) {
    return res.status(400).json({ error: 'missing_fields' });
  }
  const newItem = {
    id: 'i-' + Date.now(),
    ownerId: req.user.id,
    title: title.trim(),
    category,
    type,
    price: type === 'rent' ? Number(price) || 0 : 0,
    currency: 'GEL',
    condition: condition || 'good',
    color: color || '',
    location: (location || req.user.location || '').trim(),
    description: description.trim(),
    images:
      Array.isArray(images) && images.length > 0
        ? images
        : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80'],
    isDemo: false,
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  await store.addItem(newItem);
  await store.logActivity('item', `New community listing created: ${newItem.title}`);
  const matches = findMatchesForItem(newItem, store.data.items, 35);
  res.status(201).json({ item: enrichItem(newItem, req.user.id), matches });
});

app.put('/api/items/:id', authMiddleware, async (req, res) => {
  const item = store.data.items.find((i) => i.id === req.params.id && i.status !== 'removed');
  if (!item) return res.status(404).json({ error: 'not_found' });
  if (item.ownerId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'forbidden' });
  }
  const fields = ['title', 'category', 'type', 'price', 'condition', 'color', 'location', 'description', 'images'];
  for (const f of fields) {
    if (req.body[f] !== undefined) {
      item[f] = f === 'price' ? Number(req.body[f]) || 0 : req.body[f];
    }
  }
  await store.updateItem(item);
  await store.logActivity('item', `Listing updated: ${item.title}`);
  res.json({ item: enrichItem(item, req.user.id) });
});

app.delete('/api/items/:id', authMiddleware, async (req, res) => {
  const item = store.data.items.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'not_found' });
  if (item.ownerId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'forbidden' });
  }
  await store.deleteItem(req.params.id);
  await store.logActivity('item', `Listing deleted: ${item.title}`);
  res.json({ ok: true });
});

// Smart Match routes
app.get('/api/matches', optionalAuth, (req, res) => {
  const matches = findAllSmartMatches(store.data.items, 35).map((m) => ({
    ...m,
    lostItem: enrichItem(m.lostItem, req.user?.id),
    foundItem: enrichItem(m.foundItem, req.user?.id),
  }));
  res.json({ matches });
});

// Favorites
app.get('/api/favorites', authMiddleware, (req, res) => {
  const favIds = new Set(
    store.data.favorites.filter((f) => f.userId === req.user.id).map((f) => f.itemId)
  );
  const items = store.data.items
    .filter((i) => favIds.has(i.id) && i.status !== 'removed')
    .map((i) => enrichItem(i, req.user.id));
  res.json({ items });
});

app.post('/api/favorites/:itemId', authMiddleware, async (req, res) => {
  const { itemId } = req.params;
  const isFavorite = await store.toggleFavorite(req.user.id, itemId);
  res.json({ ok: true, isFavorite });
});

// Messages
app.get('/api/messages', authMiddleware, (req, res) => {
  const msgs = store.data.messages
    .filter((m) => m.toId === req.user.id || m.fromId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((m) => {
      const from = store.data.users.find((u) => u.id === m.fromId);
      const to = store.data.users.find((u) => u.id === m.toId);
      const item = store.data.items.find((i) => i.id === m.itemId);
      return {
        ...m,
        from: from ? { id: from.id, name: from.name, avatar: from.avatar } : null,
        to: to ? { id: to.id, name: to.name, avatar: to.avatar } : null,
        item: item ? { id: item.id, title: item.title } : null,
      };
    });
  res.json({ messages: msgs });
});

app.post('/api/messages', authMiddleware, async (req, res) => {
  const { toId, itemId, text } = req.body || {};
  if (!toId || !text || !text.trim()) {
    return res.status(400).json({ error: 'missing_fields' });
  }
  const msg = {
    id: 'm-' + Date.now(),
    fromId: req.user.id,
    toId,
    itemId: itemId || null,
    text: text.trim(),
    createdAt: new Date().toISOString(),
    read: false,
  };
  await store.addMessage(msg);
  res.status(201).json({ message: msg });
});

// Reports
app.post('/api/reports', authMiddleware, async (req, res) => {
  const { itemId, reason } = req.body || {};
  if (!itemId || !reason || !reason.trim()) {
    return res.status(400).json({ error: 'missing_fields' });
  }
  const report = {
    id: 'r-' + Date.now(),
    itemId,
    reporterId: req.user.id,
    reason: reason.trim(),
    status: 'open',
    createdAt: new Date().toISOString(),
  };
  await store.addReport(report);
  await store.logActivity('report', `New report submitted for item ${itemId}`);
  res.status(201).json({ report });
});

// Admin routes
app.get('/api/admin/overview', authMiddleware, adminMiddleware, (_req, res) => {
  const items = store.data.items.filter((i) => i.status !== 'removed');
  const stats = {
    totalUsers: store.data.users.length,
    totalItems: items.length,
    demoItems: items.filter((i) => Boolean(i.isDemo)).length,
    communityItems: items.filter((i) => !i.isDemo).length,
    lostCount: items.filter((i) => i.type === 'lost').length,
    foundCount: items.filter((i) => i.type === 'found').length,
    openReports: store.data.reports.filter((r) => r.status === 'open').length,
    smartMatches: findAllSmartMatches(items, 35).length,
  };
  res.json({
    stats,
    users: store.data.users.map(sanitizeUser),
    items: items.map((i) => enrichItem(i)),
    reports: store.data.reports.map((r) => ({
      ...r,
      item: store.data.items.find((i) => i.id === r.itemId) || null,
      reporter: sanitizeUser(store.data.users.find((u) => u.id === r.reporterId)),
    })),
    activity: store.data.activity.slice(0, 25),
  });
});

app.delete('/api/admin/users/:id', authMiddleware, adminMiddleware, async (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ error: 'cannot_delete_self' });
  }
  await store.deleteUser(req.params.id);
  await store.logActivity('admin', `User removed: ${req.params.id}`);
  res.json({ ok: true });
});

app.patch('/api/admin/users/:id/role', authMiddleware, adminMiddleware, async (req, res) => {
  const user = store.data.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'not_found' });
  user.role = req.body.role === 'admin' ? 'admin' : 'user';
  await store.updateUser(user);
  await store.logActivity('admin', `Updated role for ${user.name} to ${user.role}`);
  res.json({ user: sanitizeUser(user) });
});

app.patch('/api/admin/reports/:id', authMiddleware, adminMiddleware, async (req, res) => {
  const report = store.data.reports.find((r) => r.id === req.params.id);
  if (!report) return res.status(404).json({ error: 'not_found' });
  report.status = req.body.status === 'resolved' ? 'resolved' : 'dismissed';
  await store.updateReport(report);
  await store.logActivity('admin', `Report ${report.id} marked as ${report.status}`);
  res.json({ report });
});

async function start() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 2000 });
    mongoConnected = true;
    console.log('Connected to MongoDB at', MONGO_URI);
  } catch (_err) {
    console.log('MongoDB not running locally; using persistent JSON store at server/data/db.json');
  }

  await store.init(mongoConnected);

  app.listen(PORT, () => {
    console.log(`LOOPLY API server running on http://localhost:${PORT}`);
  });
}

start();
