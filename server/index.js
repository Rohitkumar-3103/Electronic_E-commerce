import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Otp } from './models/Otp.js';
import { User } from './models/User.js';
import { requireAdmin, requireAuth, requireSelfOrAdmin } from './middleware/auth.js';
import { signJwt, verifyJwt } from './utils/jwt.js';
import { sendVerificationEmail } from './utils/mailer.js';
import { hashPassword, verifyPassword } from './utils/password.js';

function issueAuthResponse(user) {
  const safe = user.toSafeJSON();
  const token = signJwt({ id: safe.id, email: safe.email, role: safe.role });
  return { ...safe, token };
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_JSON_PATH = path.join(__dirname, 'db.json');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/techmart';

app.use(cors());
app.use(express.json());

function readJsonDb() {
  const raw = fs.readFileSync(DB_JSON_PATH, 'utf-8');
  return JSON.parse(raw);
}

function writeJsonDb(data) {
  fs.writeFileSync(DB_JSON_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

async function seedDefaultUsers() {
  // Provision initial admin only when explicitly configured via environment variables
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const adminExists = await User.findOne({ email: adminEmail });
    if (!adminExists) {
      await User.create({
        name: 'Admin User',
        email: adminEmail,
        password: hashPassword(String(adminPassword)),
        role: 'admin',
        provider: 'local',
        emailVerified: true
      });
    }
  }

  // Seed non-privileged demo customer account in non-production environments
  if (process.env.NODE_ENV !== 'production') {
    const demoEmail = 'alex@techmart.com';
    const exists = await User.findOne({ email: demoEmail });
    if (!exists) {
      await User.create({
        name: 'Alex Rivera',
        email: demoEmail,
        password: hashPassword('user123'),
        role: 'user',
        provider: 'local',
        emailVerified: true
      });
    }
  }
}

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    mongoConnected: mongoose.connection.readyState === 1
  });
});

// --- Auth Routes (MongoDB) ---
app.post('/auth/send-signup-otp', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const emailOtp = String(Math.floor(100000 + Math.random() * 900000));

    await Otp.deleteMany({ email: normalizedEmail });
    await Otp.create({
      email: normalizedEmail,
      emailOtp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const emailResult = await sendVerificationEmail({
      to: normalizedEmail,
      name: String(name).trim(),
      verifyUrl: `${clientUrl}/login?otp=${emailOtp}`
    });

    const allowDemoFallback =
      process.env.NODE_ENV !== 'production' && process.env.ALLOW_DEMO_OTP === 'true';
    return res.json({
      ok: true,
      emailSent: emailResult.sent,
      message: emailResult.sent
        ? 'Verification OTP sent to your Gmail'
        : 'Verification OTP generated (configure server/.env for real Gmail)',
      ...(!emailResult.sent && allowDemoFallback ? { demoEmailOtp: emailOtp } : {})
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/auth/verify-signup-otp', async (req, res) => {
  try {
    const { name, email, password, emailOtp } = req.body;
    if (!name || !email || !password || !emailOtp) {
      return res.status(400).json({ error: 'All signup fields and Gmail OTP are required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const record = await Otp.findOne({ email: normalizedEmail });
    if (!record) {
      return res.status(400).json({ error: 'OTP expired or not found. Please request a new OTP.' });
    }
    if (record.emailOtp !== String(emailOtp).trim()) {
      return res.status(400).json({ error: 'Invalid Gmail OTP' });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashPassword(String(password)),
      role: 'user',
      provider: 'local',
      emailVerified: true,
      phoneVerified: false
    });

    await Otp.deleteMany({ email: normalizedEmail });
    return res.status(201).json(issueAuthResponse(user));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashPassword(String(password)),
      role: 'user',
      provider: 'local',
      emailVerified: false,
      phoneVerified: false
    });

    const token = signJwt(
      { id: user._id.toString(), email: user.email, purpose: 'email_verify' },
      3600
    );

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const verifyUrl = `${clientUrl}/verify/${token}`;
    const emailResult = await sendVerificationEmail({
      to: user.email,
      name: user.name,
      verifyUrl
    });

    const allowDemoFallback =
      process.env.NODE_ENV !== 'production' && process.env.ALLOW_DEMO_OTP === 'true';
    return res.status(201).json({
      message: emailResult.sent
        ? 'Verification email sent to your Gmail inbox!'
        : 'Account created (configure server/.env to send real Gmail)',
      emailSent: emailResult.sent,
      user: user.toSafeJSON(),
      ...(!emailResult.sent && allowDemoFallback ? { verificationToken: token } : {})
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/auth/verify/:token', async (req, res) => {
  try {
    const decoded = verifyJwt(req.params.token);
    if (!decoded?.id || decoded.purpose !== 'email_verify') {
      return res.status(400).json({ error: 'Verification link expired or invalid' });
    }
    const user = await User.findByIdAndUpdate(
      decoded.id,
      { emailVerified: true },
      { new: true }
    );
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json(issueAuthResponse(user));
  } catch {
    return res.status(400).json({ error: 'Invalid verification link' });
  }
});

app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !verifyPassword(String(password), user.password)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    return res.json(issueAuthResponse(user));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/auth/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.auth.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json(user.toSafeJSON());
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/auth/oauth/status', (_req, res) => {
  res.json({
    google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    github: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET)
  });
});

app.get('/auth/google', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return res.status(400).json({ error: 'GOOGLE_CLIENT_ID is not configured in server/.env' });
  }
  const serverUrl = process.env.SERVER_URL || `http://localhost:${PORT}`;
  const redirectUri = `${serverUrl}/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    prompt: 'select_account'
  });
  return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

app.get('/auth/google/callback', async (req, res) => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  try {
    const { code } = req.query;
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    if (!code || !clientId || !clientSecret) {
      return res.redirect(`${clientUrl}/login?oauthError=${encodeURIComponent('Google OAuth failed')}`);
    }

    const serverUrl = process.env.SERVER_URL || `http://localhost:${PORT}`;
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code),
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${serverUrl}/auth/google/callback`,
        grant_type: 'authorization_code'
      })
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return res.redirect(`${clientUrl}/login?oauthError=${encodeURIComponent('Google token exchange failed')}`);
    }

    const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const profile = await profileRes.json();
    const email = String(profile.email || '').trim().toLowerCase();
    if (!email) {
      return res.redirect(`${clientUrl}/login?oauthError=${encodeURIComponent('Google email unavailable')}`);
    }

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        name: profile.name || email.split('@')[0],
        email,
        avatar: profile.picture || '',
        password: hashPassword(`google-${crypto.randomUUID()}`),
        role: 'user',
        provider: 'google',
        emailVerified: true
      });
    } else if (!user.avatar && profile.picture) {
      user.avatar = profile.picture;
      user.emailVerified = true;
      await user.save();
    }

    const { token } = issueAuthResponse(user);
    return res.redirect(`${clientUrl}/login?oauthToken=${encodeURIComponent(token)}`);
  } catch (err) {
    return res.redirect(`${clientUrl}/login?oauthError=${encodeURIComponent(err.message)}`);
  }
});

app.get('/auth/github', (_req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) {
    return res.status(400).json({ error: 'GITHUB_CLIENT_ID is not configured in server/.env' });
  }
  const serverUrl = process.env.SERVER_URL || `http://localhost:${PORT}`;
  const redirectUri = `${serverUrl}/auth/github/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: 'read:user user:email'
  });
  return res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
});

app.get('/auth/github/callback', async (req, res) => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  try {
    const { code } = req.query;
    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;
    if (!code || !clientId || !clientSecret) {
      return res.redirect(`${clientUrl}/login?oauthError=${encodeURIComponent('GitHub OAuth failed')}`);
    }

    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code: String(code)
      })
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return res.redirect(`${clientUrl}/login?oauthError=${encodeURIComponent('GitHub token exchange failed')}`);
    }

    const ghHeaders = {
      Authorization: `Bearer ${tokenData.access_token}`,
      'User-Agent': 'TechMart-App'
    };
    const userRes = await fetch('https://api.github.com/user', { headers: ghHeaders });
    const ghUser = await userRes.json();

    let email = ghUser.email;
    if (!email) {
      const emailsRes = await fetch('https://api.github.com/user/emails', { headers: ghHeaders });
      const emails = await emailsRes.json();
      const primary = Array.isArray(emails) ? emails.find((e) => e.primary && e.verified) || emails[0] : null;
      email = primary?.email;
    }

    const normalizedEmail = String(email || `${ghUser.login}@users.noreply.github.com`).trim().toLowerCase();
    let user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      user = await User.create({
        name: ghUser.name || ghUser.login || 'GitHub User',
        email: normalizedEmail,
        avatar: ghUser.avatar_url || '',
        password: hashPassword(`github-${crypto.randomUUID()}`),
        role: 'user',
        provider: 'github',
        emailVerified: true
      });
    } else if (!user.avatar && ghUser.avatar_url) {
      user.avatar = ghUser.avatar_url;
      user.emailVerified = true;
      await user.save();
    }

    const { token } = issueAuthResponse(user);
    return res.redirect(`${clientUrl}/login?oauthToken=${encodeURIComponent(token)}`);
  } catch (err) {
    return res.redirect(`${clientUrl}/login?oauthError=${encodeURIComponent(err.message)}`);
  }
});

app.post('/auth/social', async (req, res) => {
  try {
    const { provider } = req.body;
    const normalizedProvider = String(provider || 'google').toLowerCase();
    const email = `${normalizedProvider}@techmart.com`;
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        name: `${provider} User`,
        email,
        password: hashPassword(`social-${Date.now()}`),
        role: 'user',
        provider: normalizedProvider === 'github' ? 'github' : 'google'
      });
    }
    return res.json(issueAuthResponse(user));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });
    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(404).json({ error: 'No account found with this email' });

    const resetCode = String(Math.floor(100000 + Math.random() * 900000));
    await Otp.deleteMany({ email: normalizedEmail });
    await Otp.create({
      email: normalizedEmail,
      emailOtp: resetCode,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const emailResult = await sendVerificationEmail({
      to: user.email,
      name: user.name,
      verifyUrl: `${clientUrl}/forgot-password?email=${encodeURIComponent(user.email)}&code=${resetCode}`
    });

    const allowDemoFallback =
      process.env.NODE_ENV !== 'production' && process.env.ALLOW_DEMO_OTP === 'true';
    return res.json({
      ok: true,
      emailSent: emailResult.sent,
      message: 'Password reset code sent to your email',
      ...(!emailResult.sent && allowDemoFallback ? { demoResetCode: resetCode } : {})
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/auth/reset-password', async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) {
      return res.status(400).json({ error: 'Email, reset code, and new password are required' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const otpRecord = await Otp.findOne({ email: normalizedEmail });
    if (!otpRecord || otpRecord.emailOtp !== String(code).trim()) {
      return res.status(400).json({ error: 'Invalid or expired reset code' });
    }

    await User.findOneAndUpdate(
      { email: normalizedEmail },
      { password: hashPassword(String(newPassword)) }
    );
    await Otp.deleteMany({ email: normalizedEmail });
    return res.json({ ok: true, message: 'Password updated! You can now sign in.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- Users Admin Routes (MongoDB) ---
app.get('/users', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.json(users.map((u) => u.toSafeJSON()));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.patch('/users/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'User not found' });
    return res.json(updated.toSafeJSON());
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete('/users/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'User not found' });
    return res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- Profile & Saved Addresses Routes (MongoDB) ---
app.put('/users/:id/profile', requireAuth, requireSelfOrAdmin, async (req, res) => {
  try {
    const { name, avatar, address, city, zipCode } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      {
        ...(name !== undefined ? { name: String(name).trim() } : {}),
        ...(avatar !== undefined ? { avatar: String(avatar) } : {}),
        ...(address !== undefined ? { address: String(address).trim() } : {}),
        ...(city !== undefined ? { city: String(city).trim() } : {}),
        ...(zipCode !== undefined ? { zipCode: String(zipCode).trim() } : {})
      },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'User not found' });
    return res.json(updated.toSafeJSON());
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/users/:id/addresses', requireAuth, requireSelfOrAdmin, async (req, res) => {
  try {
    const { fullName, email, address, city, state, zipCode, country } = req.body;
    if (!fullName || !email || !address || !city || !state || !zipCode) {
      return res.status(400).json({ error: 'All address fields are required' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    user.addresses.push({
      fullName: String(fullName).trim(),
      email: String(email).trim(),
      address: String(address).trim(),
      city: String(city).trim(),
      state: String(state).trim(),
      zipCode: String(zipCode).trim(),
      country: String(country || 'India').trim()
    });
    await user.save();
    return res.status(201).json(user.toSafeJSON());
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete('/users/:id/addresses/:addressId', requireAuth, requireSelfOrAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.addresses = user.addresses.filter((a) => a._id.toString() !== req.params.addressId);
    await user.save();
    return res.json(user.toSafeJSON());
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- Products Routes (db.json) ---
app.get('/products', (_req, res) => {
  res.json(readJsonDb().products || []);
});

app.post('/products', requireAuth, requireAdmin, (req, res) => {
  const db = readJsonDb();
  const product = { ...req.body, id: req.body.id || String(Date.now()) };
  db.products.unshift(product);
  writeJsonDb(db);
  res.status(201).json(product);
});

app.patch('/products/:id', requireAuth, requireAdmin, (req, res) => {
  const db = readJsonDb();
  const idx = db.products.findIndex((p) => String(p.id) === String(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Product not found' });
  db.products[idx] = { ...db.products[idx], ...req.body };
  writeJsonDb(db);
  return res.json(db.products[idx]);
});

app.delete('/products/:id', requireAuth, requireAdmin, (req, res) => {
  const db = readJsonDb();
  db.products = db.products.filter((p) => String(p.id) !== String(req.params.id));
  writeJsonDb(db);
  res.json({ deleted: true });
});

app.post('/products/:id/reviews', requireAuth, (req, res) => {
  const { userName, rating, comment } = req.body;
  if (!userName || !rating || !comment) {
    return res.status(400).json({ error: 'Name, rating, and comment are required' });
  }
  const numericRating = Math.min(5, Math.max(1, Number(rating)));
  const db = readJsonDb();
  const idx = db.products.findIndex((p) => String(p.id) === String(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Product not found' });

  const product = db.products[idx];
  const reviews = Array.isArray(product.reviews) ? [...product.reviews] : [];
  reviews.unshift({
    id: `rev-${Date.now()}`,
    userName: String(userName).trim(),
    rating: numericRating,
    comment: String(comment).trim(),
    createdAt: new Date().toISOString()
  });

  const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  product.reviews = reviews;
  product.reviewsCount = reviews.length;
  product.rating = Number(avg.toFixed(1));

  db.products[idx] = product;
  writeJsonDb(db);
  return res.status(201).json(product);
});

function computeVerifiedOrder(db, rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { error: 'Order must contain at least one item', status: 400 };
  }
  let subtotal = 0;
  const verifiedItems = [];

  for (const item of rawItems) {
    const prod = db.products.find((p) => String(p.id) === String(item.productId));
    if (!prod) {
      return { error: `Product not found: ${item.productId}`, status: 404 };
    }
    const qty = Math.max(1, Number(item.quantity || 1));
    if (Number(prod.stock) < qty) {
      return { error: `Insufficient stock for ${prod.name}`, status: 400 };
    }
    const unitPrice = Number(prod.price);
    subtotal += unitPrice * qty;
    verifiedItems.push({
      productId: prod.id,
      name: prod.name,
      image: prod.image,
      price: unitPrice,
      quantity: qty
    });
  }

  const shipping = subtotal >= 5000 ? 0 : 199;
  return {
    verifiedItems,
    subtotal,
    shipping,
    total: subtotal + shipping
  };
}

// --- Payments Routes (Razorpay) ---
app.post('/payments/create-order', requireAuth, async (req, res) => {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return res.json({
        configured: false,
        message: 'Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to server/.env to enable live Razorpay checkout.'
      });
    }

    const db = readJsonDb();
    const calc = computeVerifiedOrder(db, req.body.items);
    if (calc.error) {
      return res.status(calc.status).json({ error: calc.error });
    }

    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: Math.round(calc.total * 100),
        currency: 'INR',
        receipt: `rcpt_${Date.now()}`
      })
    });

    const rzpData = await rzpRes.json();
    if (!rzpRes.ok) {
      return res.status(502).json({ error: rzpData?.error?.description || 'Failed to create Razorpay order' });
    }

    return res.json({
      configured: true,
      keyId,
      razorpayOrderId: rzpData.id,
      amount: rzpData.amount,
      currency: rzpData.currency
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/payments/verify', requireAuth, (req, res) => {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return res.status(400).json({ error: 'Razorpay is not configured on the server' });
  }

  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    customerName,
    customerEmail,
    shippingAddress,
    paymentMethod,
    items
  } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ error: 'Missing Razorpay payment verification fields' });
  }

  const expectedSig = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const sigBuf = Buffer.from(String(razorpay_signature));
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return res.status(400).json({ error: 'Invalid Razorpay payment signature' });
  }

  const db = readJsonDb();
  const calc = computeVerifiedOrder(db, items);
  if (calc.error) {
    return res.status(calc.status).json({ error: calc.error });
  }

  for (const item of calc.verifiedItems) {
    const prod = db.products.find((p) => String(p.id) === String(item.productId));
    if (prod) prod.stock = Math.max(0, Number(prod.stock) - item.quantity);
  }

  const order = {
    id: `ORD-${Date.now()}`,
    userId: req.auth.id,
    customerName,
    customerEmail,
    shippingAddress,
    paymentMethod: paymentMethod || 'Razorpay',
    paymentStatus: 'Paid',
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    items: calc.verifiedItems,
    subtotal: calc.subtotal,
    shipping: calc.shipping,
    total: calc.total,
    status: 'Processing',
    createdAt: new Date().toISOString()
  };

  db.orders.unshift(order);
  writeJsonDb(db);
  return res.status(201).json(order);
});

// --- Orders Routes (db.json) ---
app.get('/orders', requireAuth, (req, res) => {
  const orders = readJsonDb().orders || [];
  if (req.auth.role === 'admin') {
    return res.json(orders);
  }
  return res.json(orders.filter((o) => String(o.userId) === String(req.auth.id)));
});

app.post('/orders', requireAuth, (req, res) => {
  const db = readJsonDb();
  const calc = computeVerifiedOrder(db, req.body.items);
  if (calc.error) {
    return res.status(calc.status).json({ error: calc.error });
  }

  for (const item of calc.verifiedItems) {
    const prod = db.products.find((p) => String(p.id) === String(item.productId));
    if (prod) prod.stock = Math.max(0, Number(prod.stock) - item.quantity);
  }

  const order = {
    ...req.body,
    id: `ORD-${Date.now()}`,
    userId: req.auth.id,
    items: calc.verifiedItems,
    subtotal: calc.subtotal,
    shipping: calc.shipping,
    total: calc.total,
    status: 'Processing',
    createdAt: new Date().toISOString()
  };

  db.orders.unshift(order);
  writeJsonDb(db);
  return res.status(201).json(order);
});

app.patch('/orders/:id', requireAuth, requireAdmin, (req, res) => {
  const db = readJsonDb();
  const idx = db.orders.findIndex((o) => String(o.id) === String(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Order not found' });

  const prev = db.orders[idx];
  const nextStatus = req.body.status;
  if (nextStatus === 'Cancelled' && prev.status !== 'Cancelled') {
    for (const item of prev.items || []) {
      const p = db.products.find((prod) => String(prod.id) === String(item.productId));
      if (p) p.stock += Number(item.quantity || 1);
    }
  }

  db.orders[idx] = { ...prev, ...req.body };
  writeJsonDb(db);
  return res.json(db.orders[idx]);
});

async function start() {
  await mongoose.connect(MONGODB_URI);
  console.log(`Connected to MongoDB at ${MONGODB_URI}`);
  await seedDefaultUsers();
  app.listen(PORT, () => {
    console.log(`TechMart API server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
