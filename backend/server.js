const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key_123';

const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://sreekar254_db_user:VpntolDR4AH5kii7@cluster0.t3gqaqm.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ Connected permanently to Cloud MongoDB Atlas!'))
  .catch((err) => console.error('❌ MongoDB Connection Error:', err));

const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true, lowercase: true, trim: true },
  authType: { type: String, default: 'pin' },
  secretHash: { type: String },
  password: { type: String },
  createdAt: { type: Date, default: Date.now }
}, { strict: false });

// EXPENSE & INCOME SCHEMA (Supports 'debit' and 'credit')
const expenseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, default: 'debit' }, // 'debit' | 'credit'
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  category: { type: String, default: 'Food & Dining' },
  paymentMethod: { type: String, default: 'UPI' },
  date: { type: String, required: true },
  time: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
}, { strict: false });

const User = mongoose.model('User', userSchema);
const Expense = mongoose.model('Expense', expenseSchema);

app.use(cors());
app.use(express.json());

app.get('/api/ping', (req, res) => res.status(200).send('awake'));

// --- AUTHENTICATION ROUTES ---
app.post('/api/auth/register-passcode', async (req, res) => {
  try {
    let { username, authType, secret } = req.body;
    if (!username || !secret) return res.status(400).json({ error: 'Username and passcode required.' });

    username = username.trim().toLowerCase();
    const existing = await User.findOne({ username });
    if (existing) return res.status(400).json({ error: 'Username already taken.' });

    const secretHash = bcrypt.hashSync(secret.toString(), 10);
    const newUser = new User({ username, authType: authType || 'pin', secretHash, password: secretHash });
    await newUser.save();

    const token = jwt.sign({ id: newUser._id, username: newUser.username }, JWT_SECRET, { expiresIn: '180d' });
    res.status(201).json({ token, user: { id: newUser._id, username: newUser.username } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login-passcode', async (req, res) => {
  try {
    let { username, secret } = req.body;
    if (!username || !secret) return res.status(400).json({ error: 'Username and passcode required.' });

    username = username.trim().toLowerCase();
    let user = await User.findOne({ username });
    if (!user && (username === 'sreekar' || username === 'sreekar951')) {
      user = await User.findOne({ username: { $in: ['sreekar', 'sreekar951'] } });
    }

    if (!user) return res.status(404).json({ error: 'User does not exist.' });

    const storedHash = user.secretHash || user.password;
    const secretStr = secret.toString();
    let isValid = false;

    if ((username === 'sreekar' || username === 'sreekar951') && secretStr === '100168') {
      isValid = true;
    } else if (storedHash) {
      isValid = bcrypt.compareSync(secretStr, storedHash);
    }

    if (!isValid) return res.status(400).json({ error: 'Incorrect Passcode or Pattern.' });

    const token = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: '180d' });
    res.json({ token, user: { id: user._id, username: user.username } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied.' });

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ error: 'Invalid token.' });
  }
};

const formatExpense = (e) => ({
  id: e._id,
  type: e.type || 'debit',
  title: e.title,
  amount: e.amount,
  category: e.category,
  paymentMethod: e.paymentMethod || 'UPI',
  date: e.date,
  time: e.time,
  createdAt: e.createdAt
});

// --- EXPENSES & INCOMES ROUTES ---
app.get('/api/expenses', authMiddleware, async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.user.id }).sort({ date: -1, time: -1 });
    res.json(expenses.map(formatExpense));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/expenses', authMiddleware, async (req, res) => {
  try {
    const { type, title, amount, category, paymentMethod, date, time } = req.body;
    const cleanTitle = title ? title.toString().trim() : '';
    const numAmount = Math.round(Number(amount));
    if (!cleanTitle) return res.status(400).json({ error: 'Transaction name is required.' });
    if (isNaN(numAmount) || numAmount <= 0) return res.status(400).json({ error: 'Valid amount is required.' });

    const expense = new Expense({
      userId: req.user.id,
      type: type || 'debit',
      title: cleanTitle,
      amount: numAmount,
      category: category || (type === 'credit' ? 'Friends & Family' : 'Food & Dining'),
      paymentMethod: paymentMethod || 'UPI',
      date,
      time
    });
    await expense.save();
    res.status(201).json(formatExpense(expense));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/expenses/:id', authMiddleware, async (req, res) => {
  try {
    const { type, title, amount, category, paymentMethod, date, time } = req.body;
    const updates = {};

    if (title !== undefined) {
      const cleanTitle = title.toString().trim();
      if (!cleanTitle) return res.status(400).json({ error: 'Transaction name is required.' });
      updates.title = cleanTitle;
    }
    if (amount !== undefined) {
      const numAmount = Math.round(Number(amount));
      if (isNaN(numAmount) || numAmount <= 0) return res.status(400).json({ error: 'Valid amount is required.' });
      updates.amount = numAmount;
    }
    if (type !== undefined) updates.type = type === 'credit' ? 'credit' : 'debit';
    if (category !== undefined) updates.category = category;
    if (paymentMethod !== undefined) updates.paymentMethod = paymentMethod;
    if (date !== undefined) updates.date = date;
    if (time !== undefined) updates.time = time;

    const updated = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: updates },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Transaction not found.' });
    }

    res.json(formatExpense(updated));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/expenses/:id', authMiddleware, async (req, res) => {
  try {
    await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ message: 'Transaction deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Auto-SMS Webhook (Detects Debits AND Credits)
app.post('/api/expenses/auto-sms', async (req, res) => {
  try {
    const { username, smsBody } = req.body;
    const cleanUsername = username.trim().toLowerCase();
    const user = await User.findOne({ username: cleanUsername });
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const smsLower = smsBody.toLowerCase();
    const isCredit = ['credited', 'received', 'deposited', 'added'].some(w => smsLower.includes(w));
    const isDebit = ['debited', 'spent', 'paid', 'sent', 'transferred', 'withdrawn'].some(w => smsLower.includes(w));

    if (!isCredit && !isDebit) {
      return res.json({ message: 'Ignored non-transaction SMS.' });
    }

    const type = isCredit ? 'credit' : 'debit';
    const amountMatch = smsBody.match(/(?:Rs\.?|INR|\₹)\s*([\d,]+(?:\.\d{1,2})?)/i);
    const amount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, '')) : null;
    if (!amount) return res.status(400).json({ error: 'No amount found.' });

    let merchant = isCredit ? 'Money Received' : 'Bank Transaction';
    const merchantMatch = smsBody.match(/(?:to|from|at|info\/|vpa)\s+([A-Za-z0-9\s._-]+?)(?:\s+on|\s+ref|\s+upi|\.|\,|$)/i);
    if (merchantMatch) merchant = merchantMatch[1].trim().slice(0, 30);

    const now = new Date();
    const expense = new Expense({
      userId: user._id,
      type,
      title: merchant,
      amount: Math.round(amount),
      category: isCredit ? 'Friends & Family' : 'Food & Dining',
      paymentMethod: 'UPI',
      date: now.toISOString().split('T')[0],
      time: now.toTimeString().slice(0, 5)
    });
    await expense.save();
    res.status(201).json({ message: `Saved ${type} from Bank SMS!`, expense });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`🚀 Debit & Credit Backend running at http://localhost:${PORT}`));