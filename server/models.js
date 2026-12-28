const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    username: { type: String, default: '' },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    avatar: { type: String, default: '' },
    location: { type: String, default: 'Tbilisi' },
    createdAt: { type: String, default: () => new Date().toISOString() },
  },
  { versionKey: false }
);

const itemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    ownerId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    category: { type: String, required: true, index: true },
    type: { type: String, required: true, index: true },
    price: { type: Number, default: 0 },
    currency: { type: String, default: 'GEL' },
    condition: { type: String, default: 'good' },
    color: { type: String, default: '' },
    location: { type: String, default: '' },
    description: { type: String, required: true },
    images: { type: [String], default: [] },
    isDemo: { type: Boolean, default: false, index: true },
    status: { type: String, default: 'active' },
    createdAt: { type: String, default: () => new Date().toISOString() },
  },
  { versionKey: false }
);

const favoriteSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    itemId: { type: String, required: true, index: true },
  },
  { versionKey: false }
);
favoriteSchema.index({ userId: 1, itemId: 1 }, { unique: true });

const messageSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    fromId: { type: String, required: true, index: true },
    toId: { type: String, required: true, index: true },
    itemId: { type: String, default: null },
    text: { type: String, required: true },
    createdAt: { type: String, default: () => new Date().toISOString() },
    read: { type: Boolean, default: false },
  },
  { versionKey: false }
);

const reportSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    itemId: { type: String, required: true },
    reporterId: { type: String, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['open', 'resolved', 'dismissed'], default: 'open' },
    createdAt: { type: String, default: () => new Date().toISOString() },
  },
  { versionKey: false }
);

const activitySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    type: { type: String, required: true },
    text: { type: String, required: true },
    createdAt: { type: String, default: () => new Date().toISOString() },
  },
  { versionKey: false }
);

module.exports = {
  User: mongoose.model('User', userSchema),
  Item: mongoose.model('Item', itemSchema),
  Favorite: mongoose.model('Favorite', favoriteSchema),
  Message: mongoose.model('Message', messageSchema),
  Report: mongoose.model('Report', reportSchema),
  Activity: mongoose.model('Activity', activitySchema),
};
