import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectMongo, getMongoStatus } from './db';
import { ProductModel, OrderModel, ReviewModel, SubscriberModel, UserModel } from './models';
import { products as initialProducts } from './data/products';
import { checkDeliveryPincode } from './data/pincode';
import {
  asCleanString,
  hashPassword,
  requireAdmin,
  signSessionToken,
  stripMongoOperators,
  verifyPassword,
} from './auth';

dotenv.config();

const app = express();
app.set('trust proxy', 1);

const PORT = Number(process.env.PORT) || 5000;

// Build explicit CORS allowlist from FRONTEND_URL & CORS_ORIGINS (never wildcard '*')
function buildAllowedOrigins(): string[] {
  const raw = [
    process.env.FRONTEND_URL || '',
    process.env.CORS_ORIGINS || '',
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173',
  ]
    .join(',')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  return Array.from(new Set(raw));
}

const allowedOrigins = buildAllowedOrigins();

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser health checks / curl / same-origin calls with no Origin header
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(cleanOrigin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not permitted by CORS policy`));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '2mb' }));

// In-memory fallback stores when MongoDB is not connected
const inMemoryUsers: any[] = [];
const inMemoryOrders: any[] = [];
const inMemoryReviews: any[] = [];
const inMemorySubscribers: any[] = [];

// Initialize MongoDB & Seed Initial Tiruppur Catalog if needed
async function initializeDatabase() {
  const isConnected = await connectMongo();
  if (isConnected) {
    try {
      const count = await ProductModel.countDocuments();
      if (count === 0) {
        console.log(`Seeding ${initialProducts.length} Tiruppur products into MongoDB Atlas...`);
        await ProductModel.insertMany(initialProducts);
        console.log('Initial product catalog seeded.');
      } else {
        const ops = initialProducts.map((p) => ({
          updateOne: {
            filter: { id: p.id },
            update: { $setOnInsert: p },
            upsert: true,
          },
        }));
        await ProductModel.bulkWrite(ops);
      }
    } catch (seedErr: any) {
      console.error('Error syncing initial catalog:', seedErr?.message);
    }
  }
}

initializeDatabase();

async function hasClaimedAdmin(): Promise<boolean> {
  if (process.env.ADMIN_PASSWORD?.trim()) return true;
  const mongo = getMongoStatus();
  if (mongo.connected) {
    const existing = await UserModel.findOne({ role: 'admin' }).lean();
    if (existing) return true;
  }
  return inMemoryUsers.some((u) => u.role === 'admin');
}

/* ==========================================================================
   ROOT & HEALTH ROUTES
   ========================================================================== */

app.get('/', (_req, res) => {
  res.json({
    service: 'xapic-backend',
    status: 'running',
    health: '/api/health',
  });
});

app.get('/api/health', (_req, res) => {
  const mongo = getMongoStatus();
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    mongo,
    counts: {
      inMemoryOrders: inMemoryOrders.length,
      inMemoryReviews: inMemoryReviews.length,
    },
  });
});

/* ==========================================================================
   PRODUCTS CATALOG
   ========================================================================== */

app.get('/api/products', async (_req, res) => {
  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const dbProducts = await ProductModel.find().lean();
      if (dbProducts.length > 0) {
        return res.json({ success: true, source: 'mongodb', data: dbProducts });
      }
    }
  } catch (err) {
    console.warn('Could not fetch products from DB, using static fallback:', err);
  }
  return res.json({ success: true, source: 'static', data: initialProducts });
});

app.get('/api/products/:id', async (req, res) => {
  const id = asCleanString(req.params.id, 120);
  if (!id) {
    return res.status(400).json({ success: false, message: 'Invalid product id' });
  }
  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const dbProduct = await ProductModel.findOne({ id }).lean();
      if (dbProduct) {
        return res.json({ success: true, source: 'mongodb', data: dbProduct });
      }
    }
  } catch (err) {
    console.warn('Error finding product by id:', err);
  }
  const found = initialProducts.find((p) => p.id === id);
  if (found) {
    return res.json({ success: true, source: 'static', data: found });
  }
  return res.status(404).json({ success: false, message: 'Product not found' });
});

app.post('/api/products', requireAdmin, async (req, res) => {
  const productData = stripMongoOperators(req.body);
  const id = asCleanString(productData?.id, 120);
  const title = asCleanString(productData?.title, 200);
  if (!id || !title) {
    return res.status(400).json({ success: false, message: 'Product id and title are required' });
  }

  const safeProduct = { ...productData, id, title };

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const updated = await ProductModel.findOneAndUpdate(
        { id },
        { $set: safeProduct },
        { upsert: true, new: true }
      );
      return res.json({ success: true, source: 'mongodb', data: updated });
    }
  } catch (err: any) {
    console.error('Error saving product:', err?.message);
  }

  const existingIndex = initialProducts.findIndex((p) => p.id === id);
  if (existingIndex >= 0) {
    initialProducts[existingIndex] = { ...initialProducts[existingIndex], ...safeProduct };
  } else {
    initialProducts.push(safeProduct);
  }
  return res.json({ success: true, source: 'memory', data: safeProduct });
});

app.post('/api/products/bulk', requireAdmin, async (req, res) => {
  const rawProducts = req.body?.products;
  if (!Array.isArray(rawProducts) || rawProducts.length === 0) {
    return res.status(400).json({ success: false, message: 'Non-empty array of products is required' });
  }

  const newProducts = rawProducts
    .map((p: any) => stripMongoOperators(p))
    .filter((p: any) => asCleanString(p?.id, 120) && asCleanString(p?.title, 200));

  if (newProducts.length === 0) {
    return res.status(400).json({ success: false, message: 'No valid products found in payload' });
  }

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const ops = newProducts.map((p: any) => ({
        updateOne: {
          filter: { id: String(p.id).trim() },
          update: { $set: p },
          upsert: true,
        },
      }));
      await ProductModel.bulkWrite(ops);
      return res.json({ success: true, source: 'mongodb', count: newProducts.length });
    }
  } catch (err: any) {
    console.error('Bulk save error:', err?.message);
  }

  newProducts.forEach((np: any) => {
    const idx = initialProducts.findIndex((p) => p.id === np.id);
    if (idx >= 0) {
      initialProducts[idx] = { ...initialProducts[idx], ...np };
    } else {
      initialProducts.push(np);
    }
  });

  return res.json({ success: true, source: 'memory', count: newProducts.length });
});

/* ==========================================================================
   ORDERS MANAGEMENT
   ========================================================================== */

app.get('/api/orders', requireAdmin, async (req, res) => {
  const phone = typeof req.query.phone === 'string' ? req.query.phone.trim() : '';
  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const query = phone ? { 'shippingAddress.phone': phone } : {};
      const orders = await OrderModel.find(query).sort({ createdAt: -1 }).lean();
      return res.json({ success: true, source: 'mongodb', data: orders });
    }
  } catch (err) {
    console.warn('Error fetching orders:', err);
  }
  const filtered = phone
    ? inMemoryOrders.filter((o) => o.shippingAddress?.phone === phone)
    : inMemoryOrders;
  return res.json({ success: true, source: 'memory', data: filtered });
});

app.post('/api/orders', async (req, res) => {
  const orderData = stripMongoOperators(req.body);
  const orderId = asCleanString(orderData?.orderId, 80);
  if (!orderId || !Array.isArray(orderData?.items) || orderData.items.length === 0) {
    return res.status(400).json({ success: false, message: 'Valid order data required' });
  }

  const safeOrder = { ...orderData, orderId };

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const created = await OrderModel.create(safeOrder);
      return res.status(201).json({ success: true, source: 'mongodb', data: created });
    }
  } catch (err: any) {
    console.error('Error creating order:', err?.message);
  }

  inMemoryOrders.unshift(safeOrder);
  return res.status(201).json({ success: true, source: 'memory', data: safeOrder });
});

app.patch('/api/orders/:orderId/status', requireAdmin, async (req, res) => {
  const orderId = asCleanString(req.params.orderId, 80);
  const status = asCleanString(req.body?.status, 40);
  const trackingNumber =
    typeof req.body?.trackingNumber === 'string' ? req.body.trackingNumber.trim().slice(0, 120) : undefined;

  const allowedStatuses = ['pending', 'in_transit', 'delivered', 'returned'];
  if (!orderId || !status || !allowedStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Valid orderId and status are required' });
  }

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const updated = await OrderModel.findOneAndUpdate(
        { orderId },
        { $set: { status, ...(trackingNumber !== undefined ? { trackingNumber } : {}) } },
        { new: true }
      );
      if (updated) {
        return res.json({ success: true, source: 'mongodb', data: updated });
      }
    }
  } catch (err) {
    console.warn('Error updating order status:', err);
  }

  const order = inMemoryOrders.find((o) => o.orderId === orderId);
  if (order) {
    order.status = status;
    if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
    return res.json({ success: true, source: 'memory', data: order });
  }
  return res.status(404).json({ success: false, message: 'Order not found' });
});

/* ==========================================================================
   PRODUCT REVIEWS
   ========================================================================== */

app.get('/api/reviews/:productId', async (req, res) => {
  const productId = asCleanString(req.params.productId, 120);
  if (!productId) {
    return res.status(400).json({ success: false, message: 'Invalid productId' });
  }
  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const reviews = await ReviewModel.find({ productId }).sort({ createdAt: -1 }).lean();
      return res.json({ success: true, source: 'mongodb', data: reviews });
    }
  } catch (err) {
    console.warn('Error fetching reviews:', err);
  }
  const filtered = inMemoryReviews.filter((r) => r.productId === productId);
  return res.json({ success: true, source: 'memory', data: filtered });
});

app.post('/api/reviews', async (req, res) => {
  const reviewData = stripMongoOperators(req.body);
  const productId = asCleanString(reviewData?.productId, 120);
  const author = asCleanString(reviewData?.author, 100);
  const rating = Number(reviewData?.rating);

  if (!productId || !author || !Number.isFinite(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, message: 'Incomplete or invalid review data' });
  }

  const newReview = {
    ...reviewData,
    productId,
    author,
    rating: Math.round(rating),
    id: asCleanString(reviewData?.id, 120) || `rev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    date:
      asCleanString(reviewData?.date, 40) ||
      new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }),
    helpfulCount: 0,
    unhelpfulCount: 0,
  };

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const created = await ReviewModel.create(newReview);
      await ProductModel.updateOne({ id: productId }, { $inc: { reviewsCount: 1 } });
      return res.status(201).json({ success: true, source: 'mongodb', data: created });
    }
  } catch (err: any) {
    console.error('Error adding review:', err?.message);
  }

  inMemoryReviews.unshift(newReview);
  return res.status(201).json({ success: true, source: 'memory', data: newReview });
});

app.post('/api/reviews/:id/vote', async (req, res) => {
  const id = asCleanString(req.params.id, 120);
  const direction = req.body?.direction === 'up' ? 'up' : req.body?.direction === 'down' ? 'down' : null;
  if (!id || !direction) {
    return res.status(400).json({ success: false, message: 'Valid review id and vote direction required' });
  }

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const inc = direction === 'up' ? { helpfulCount: 1 } : { unhelpfulCount: 1 };
      const updated = await ReviewModel.findOneAndUpdate({ id }, { $inc: inc }, { new: true });
      if (updated) {
        return res.json({ success: true, source: 'mongodb', data: updated });
      }
    }
  } catch (err) {
    console.warn('Error voting on review:', err);
  }

  const review = inMemoryReviews.find((r) => r.id === id);
  if (review) {
    if (direction === 'up') review.helpfulCount = (review.helpfulCount || 0) + 1;
    else review.unhelpfulCount = (review.unhelpfulCount || 0) + 1;
    return res.json({ success: true, source: 'memory', data: review });
  }
  return res.status(404).json({ success: false, message: 'Review not found' });
});

/* ==========================================================================
   XAPIC CLUB & PINCODE
   ========================================================================== */

app.post('/api/club/join', async (req, res) => {
  const phoneNumber = asCleanString(req.body?.phoneNumber, 30);
  const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 100) : '';
  if (!phoneNumber) {
    return res.status(400).json({ success: false, message: 'Phone number is required' });
  }

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const subscriber = await SubscriberModel.findOneAndUpdate(
        { phoneNumber },
        { $set: { phoneNumber, name, isClubMember: true, couponGranted: 'DWL40' } },
        { upsert: true, new: true }
      );
      return res.json({ success: true, source: 'mongodb', data: subscriber });
    }
  } catch (err: any) {
    console.error('Error joining club:', err?.message);
  }

  const existing = inMemorySubscribers.find((s) => s.phoneNumber === phoneNumber);
  if (!existing) {
    inMemorySubscribers.push({ phoneNumber, name, isClubMember: true, joinedAt: new Date() });
  }
  return res.json({ success: true, source: 'memory', data: { phoneNumber, isClubMember: true } });
});

app.get('/api/pincode/:pincode', (req, res) => {
  const result = checkDeliveryPincode(String(req.params.pincode || ''));
  res.json({ success: true, data: result });
});

/* ==========================================================================
   AUTHENTICATION (SCRYPT PASSWORD HASHING + BEARER SESSION TOKEN)
   ========================================================================== */

app.get('/api/auth/admin-status', async (_req, res) => {
  const configured = await hasClaimedAdmin();
  res.json({ success: true, adminConfigured: configured });
});

// One-time admin claim route when ADMIN_PASSWORD env var is unset and no admin exists yet
app.post('/api/auth/admin-claim', async (req, res) => {
  const alreadyClaimed = await hasClaimedAdmin();
  if (alreadyClaimed) {
    return res.status(409).json({
      success: false,
      message: 'Admin account is already configured. Please sign in instead.',
    });
  }

  const password = asCleanString(req.body?.password, 128);
  if (!password || password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Admin password must be at least 6 characters',
    });
  }

  const hashedPassword = hashPassword(password);
  const adminRecord = {
    username: 'admin',
    password: hashedPassword,
    name: 'Tiruppur Mill Administrator',
    role: 'admin' as const,
    email: 'admin@xapic.in',
    phoneNumber: '',
  };

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      await UserModel.findOneAndUpdate(
        { username: 'admin' },
        { $set: adminRecord },
        { upsert: true, new: true }
      );
    } else {
      inMemoryUsers.push(adminRecord);
    }
  } catch (err: any) {
    console.error('Error claiming admin account:', err?.message);
    inMemoryUsers.push(adminRecord);
  }

  const token = signSessionToken('admin', 'admin');
  return res.status(201).json({
    success: true,
    token,
    user: {
      username: adminRecord.username,
      name: adminRecord.name,
      role: 'admin',
      email: adminRecord.email,
      isLoggedIn: true,
      loginTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    },
  });
});

app.post('/api/auth/login', async (req, res) => {
  const username = asCleanString(req.body?.username, 80);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required' });
  }

  const cleanUsername = username.toLowerCase();

  // Configured ADMIN_PASSWORD environment variable always overrides stored fallback for admin
  const envAdminPass = process.env.ADMIN_PASSWORD?.trim();
  if (cleanUsername === 'admin' && envAdminPass && verifyPassword(password, envAdminPass)) {
    const token = signSessionToken('admin', 'admin');
    return res.json({
      success: true,
      source: 'env',
      token,
      user: {
        username: 'admin',
        name: 'Tiruppur Mill Administrator',
        role: 'admin',
        email: 'admin@xapic.in',
        isLoggedIn: true,
        loginTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      },
    });
  }

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const user = await UserModel.findOne({ username: cleanUsername });
      if (user && verifyPassword(password, user.password)) {
        const role: 'admin' | 'user' = user.role === 'admin' ? 'admin' : 'user';
        const token = signSessionToken(user.username, role);
        return res.json({
          success: true,
          source: 'mongodb',
          token,
          user: {
            username: user.username,
            name: user.name || user.username,
            role,
            email: user.email,
            phoneNumber: user.phoneNumber,
            isLoggedIn: true,
            loginTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          },
        });
      }
    }
  } catch (err: any) {
    console.warn('Error during user login:', err?.message);
  }

  const memUser = inMemoryUsers.find(
    (u) => u.username.toLowerCase() === cleanUsername && verifyPassword(password, u.password)
  );
  if (memUser) {
    const role: 'admin' | 'user' = memUser.role === 'admin' ? 'admin' : 'user';
    const token = signSessionToken(memUser.username, role);
    return res.json({
      success: true,
      source: 'memory',
      token,
      user: {
        username: memUser.username,
        name: memUser.name || memUser.username,
        role,
        email: memUser.email,
        phoneNumber: memUser.phoneNumber,
        isLoggedIn: true,
        loginTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      },
    });
  }

  return res.status(401).json({
    success: false,
    message: 'Invalid username or password.',
  });
});

app.post('/api/auth/register', async (req, res) => {
  const username = asCleanString(req.body?.username, 60);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 100) : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase().slice(0, 120) : '';

  if (!username || username.length < 3) {
    return res.status(400).json({ success: false, message: 'Username must be at least 3 characters' });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }

  const cleanUsername = username.toLowerCase();
  if (cleanUsername === 'admin') {
    return res.status(403).json({ success: false, message: 'Reserved username. Please choose another.' });
  }

  const newUserRecord = {
    username: cleanUsername,
    password: hashPassword(password),
    name: name || cleanUsername,
    role: 'user' as const,
    email: email || `${cleanUsername}@xapic.in`,
    phoneNumber: '',
  };

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const existing = await UserModel.findOne({ username: cleanUsername });
      if (existing) {
        return res.status(409).json({ success: false, message: 'Username already taken. Please choose another.' });
      }
      const created = await UserModel.create(newUserRecord);
      const token = signSessionToken(created.username, 'user');
      return res.status(201).json({
        success: true,
        source: 'mongodb',
        token,
        user: {
          username: created.username,
          name: created.name,
          role: 'user',
          email: created.email,
          isLoggedIn: true,
          loginTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        },
      });
    }
  } catch (err: any) {
    console.error('Error during user registration:', err?.message);
  }

  const existingMem = inMemoryUsers.find((u) => u.username.toLowerCase() === cleanUsername);
  if (existingMem) {
    return res.status(409).json({ success: false, message: 'Username already taken. Please choose another.' });
  }

  inMemoryUsers.push(newUserRecord);
  const token = signSessionToken(newUserRecord.username, 'user');
  return res.status(201).json({
    success: true,
    source: 'memory',
    token,
    user: {
      username: newUserRecord.username,
      name: newUserRecord.name,
      role: 'user',
      email: newUserRecord.email,
      isLoggedIn: true,
      loginTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    },
  });
});

// Clean JSON 404 fallback for unknown routes
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'API route not found' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`XAPIC Backend API running on port ${PORT}`);
});
