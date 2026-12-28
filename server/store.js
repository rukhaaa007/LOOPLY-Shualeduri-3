const fs = require('fs');
const path = require('path');
const { buildSeedData } = require('./seedData');
const { User, Item, Favorite, Message, Report, Activity } = require('./models');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const OLD_SEEDED_AVATARS = new Set([
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
]);

class DualStore {
  constructor() {
    this.data = null;
    this.useMongo = false;
  }

  async init(mongoConnected) {
    this.useMongo = Boolean(mongoConnected);
    const seed = await buildSeedData();

    if (this.useMongo) {
      await this.syncMongoSeed(seed);
      await this.loadFromMongo();
      return;
    }

    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      try {
        const existing = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
        this.data = this.mergeMissingDemoSeed(existing, seed);
        this.saveJson();
        return;
      } catch (_err) {
        console.warn('Could not parse existing db.json, recreating seed data.');
      }
    }
    this.data = seed;
    this.saveJson();
  }

  mergeMissingDemoSeed(existing, seed) {
    const out = {
      users: existing.users || [],
      items: existing.items || [],
      favorites: existing.favorites || [],
      messages: existing.messages || [],
      reports: existing.reports || [],
      activity: existing.activity || [],
    };
    const userIds = new Set(out.users.map((u) => u.id));
    for (const u of seed.users) {
      if (!userIds.has(u.id)) {
        out.users.push(u);
      } else if (u.id === 'u-admin' || u.id === 'u-1') {
        const idx = out.users.findIndex((x) => x.id === u.id);
        if (idx >= 0) {
          const prevAvatar = out.users[idx].avatar || '';
          out.users[idx] = {
            ...out.users[idx],
            name: u.name,
            username: u.username,
            role: u.role,
            avatar: OLD_SEEDED_AVATARS.has(prevAvatar) ? '' : prevAvatar,
          };
        }
      }
    }
    // Preserve user-created listings (isDemo === false), and ensure all 26 curated demo listings exist
    const existingIds = new Set(out.items.map((i) => i.id));
    for (const item of seed.items) {
      if (!existingIds.has(item.id)) {
        out.items.push(item);
      } else {
        const idx = out.items.findIndex((x) => x.id === item.id);
        if (idx >= 0 && out.items[idx].isDemo === undefined) {
          out.items[idx] = { ...item, ...out.items[idx], isDemo: true };
        }
      }
    }
    if (out.activity.length === 0) out.activity = seed.activity;
    return out;
  }

  async syncMongoSeed(seed) {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      await User.insertMany(seed.users, { ordered: false }).catch(() => {});
    } else {
      for (const u of seed.users.filter((x) => x.id === 'u-admin' || x.id === 'u-1')) {
        const existing = await User.findOne({ $or: [{ id: u.id }, { email: u.email }] }).lean();
        if (existing) {
          const nextAvatar = OLD_SEEDED_AVATARS.has(existing.avatar || '') ? '' : existing.avatar || '';
          await User.updateOne(
            { _id: existing._id },
            { $set: { name: u.name, username: u.username, role: u.role, avatar: nextAvatar } }
          );
        } else {
          await User.create(u).catch(() => {});
        }
      }
    }
    const demoCount = await Item.countDocuments({ isDemo: true });
    if (demoCount < seed.items.length) {
      for (const item of seed.items) {
        await Item.updateOne({ id: item.id }, { $setOnInsert: item }, { upsert: true });
      }
    }
    if ((await Favorite.countDocuments()) === 0) {
      await Favorite.insertMany(seed.favorites, { ordered: false }).catch(() => {});
    }
    if ((await Message.countDocuments()) === 0) {
      await Message.insertMany(seed.messages, { ordered: false }).catch(() => {});
    }
    if ((await Report.countDocuments()) === 0) {
      await Report.insertMany(seed.reports, { ordered: false }).catch(() => {});
    }
    if ((await Activity.countDocuments()) === 0) {
      await Activity.insertMany(seed.activity, { ordered: false }).catch(() => {});
    }
  }

  async loadFromMongo() {
    const [users, items, favorites, messages, reports, activity] = await Promise.all([
      User.find({}).lean(),
      Item.find({}).lean(),
      Favorite.find({}).lean(),
      Message.find({}).lean(),
      Report.find({}).lean(),
      Activity.find({}).sort({ createdAt: -1 }).limit(100).lean(),
    ]);
    this.data = { users, items, favorites, messages, reports, activity };
  }

  saveJson() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf8');
  }

  async addUser(user) {
    this.data.users.push(user);
    if (this.useMongo) await User.create(user);
    else this.saveJson();
  }

  async updateUser(user) {
    if (this.useMongo) {
      await User.updateOne(
        { id: user.id },
        { $set: { name: user.name, username: user.username || '', location: user.location, avatar: user.avatar || '', role: user.role } }
      );
    } else {
      this.saveJson();
    }
  }

  async deleteUser(id) {
    this.data.users = this.data.users.filter((u) => u.id !== id);
    if (this.useMongo) await User.deleteOne({ id });
    else this.saveJson();
  }

  async addItem(item) {
    this.data.items.unshift(item);
    if (this.useMongo) await Item.create(item);
    else this.saveJson();
  }

  async updateItem(item) {
    if (this.useMongo) {
      await Item.updateOne({ id: item.id }, { $set: item });
    } else {
      this.saveJson();
    }
  }

  async deleteItem(id) {
    this.data.items = this.data.items.filter((i) => i.id !== id);
    this.data.favorites = this.data.favorites.filter((f) => f.itemId !== id);
    if (this.useMongo) {
      await Promise.all([Item.deleteOne({ id }), Favorite.deleteMany({ itemId: id })]);
    } else {
      this.saveJson();
    }
  }

  async toggleFavorite(userId, itemId) {
    const idx = this.data.favorites.findIndex((f) => f.userId === userId && f.itemId === itemId);
    let isFavorite = false;
    if (idx >= 0) {
      this.data.favorites.splice(idx, 1);
      if (this.useMongo) await Favorite.deleteOne({ userId, itemId });
    } else {
      const fav = { userId, itemId };
      this.data.favorites.push(fav);
      isFavorite = true;
      if (this.useMongo) await Favorite.create(fav);
    }
    if (!this.useMongo) this.saveJson();
    return isFavorite;
  }

  async addMessage(msg) {
    this.data.messages.unshift(msg);
    if (this.useMongo) await Message.create(msg);
    else this.saveJson();
  }

  async addReport(report) {
    this.data.reports.unshift(report);
    if (this.useMongo) await Report.create(report);
    else this.saveJson();
  }

  async updateReport(report) {
    if (this.useMongo) await Report.updateOne({ id: report.id }, { $set: { status: report.status } });
    else this.saveJson();
  }

  async logActivity(type, text) {
    const entry = {
      id: 'a-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      type,
      text,
      createdAt: new Date().toISOString(),
    };
    this.data.activity.unshift(entry);
    if (this.data.activity.length > 100) {
      this.data.activity = this.data.activity.slice(0, 100);
    }
    if (this.useMongo) await Activity.create(entry);
    else this.saveJson();
  }
}

module.exports = { DualStore };
