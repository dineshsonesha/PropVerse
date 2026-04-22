const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Razorpay = require('razorpay');
const Subscription = require('../models/Subscription');
const User = require('../models/User');
const Property = require('../models/Property');
const { protect, authorize } = require('../middleware/auth');

// Initialize Razorpay with environment variables
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ─── Plan Configurations (hardcoded — no DB seeding needed) ──────────
const PLANS = {
  monthly: {
    id: 'monthly',
    name: 'Monthly Premium',
    price: 99,
    durationDays: 30,
    features: [
      'Priority listing in search results',
      'Premium badge on all your properties',
      'Boosted visibility across the platform',
      'Properties recommended to buyers first',
      'Highlighted in featured section',
    ],
  },
  yearly: {
    id: 'yearly',
    name: 'Yearly Premium',
    price: 987,
    durationDays: 365,
    popular: true,
    features: [
      'Everything in Monthly plan',
      'Priority listing for 12 months',
      'Premium badge on all your properties',
      'Boosted visibility across the platform',
      'Properties recommended to buyers first',
      'Highlighted in featured section',
      'Save ₹201 compared to monthly',
    ],
  },
};


// ─── GET /api/plans — Return available plans ────────────────────────
router.get('/', (req, res) => {
  res.json({ success: true, plans: Object.values(PLANS) });
});

// ─── GET /api/plans/my-subscription — Current user's active sub ─────
router.get('/my-subscription', protect, async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({
      user: req.user._id,
      status: 'verified',
      expiresAt: { $gt: new Date() },
    }).sort({ expiresAt: -1 });

    res.json({ success: true, subscription: subscription || null });
  } catch (e) { next(e); }
});

// ─── POST /api/plans/initiate — Create pending subscription & Razorpay Order
router.post('/initiate', protect, authorize('seller', 'agent', 'builder', 'admin'), async (req, res, next) => {
  try {
    const { planId } = req.body;
    console.log(`[RAZORPAY] Received request - User: ${req.user.email}, Plan: ${planId}`);
    
    // Initialize inside handler to ensure keys are loaded
    const rzp = new Razorpay({
      key_id: (process.env.RAZORPAY_KEY_ID || '').trim(),
      key_secret: (process.env.RAZORPAY_KEY_SECRET || '').trim(),
    });

    if (!rzp.key_id) throw new Error('Razorpay Key ID is missing');

    const plan = PLANS[planId];
    if (!plan) {
      console.log(`[RAZORPAY] Invalid plan requested: ${planId}`);
      return res.status(400).json({ success: false, message: 'Invalid plan selected' });
    }

    // Check if user already has an active subscription
    const existing = await Subscription.findOne({
      user: req.user._id,
      status: 'verified',
      expiresAt: { $gt: new Date() },
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `You already have an active ${existing.plan} subscription until ${existing.expiresAt.toDateString()}`,
      });
    }

    const options = {
      amount: plan.price * 100, 
      currency: "INR",
      receipt: `rcpt_${Date.now()}_${req.user._id.toString().slice(-6)}`
    };

    const order = await rzp.orders.create(options);

    // Calculate expiry
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + plan.durationDays);

    // Create pending subscription
    const subscription = await Subscription.create({
      user: req.user._id,
      plan: planId,
      amount: plan.price,
      status: 'pending',
      expiresAt,
      // Store the Razorpay order ID
      upiTransactionId: order.id 
    });

    res.json({
      success: true,
      subscription,
      orderId: order.id,
      amount: plan.price,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (e) {
    console.error('RAZORPAY_INITIATE_ERROR:', e);
    next(e);
  }
});

// ─── POST /api/plans/verify — Verify Razorpay payment signature & activate
router.post('/verify', protect, authorize('seller', 'agent', 'builder', 'admin'), async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Missing payment details' });
    }

    // Initialize inside handler to ensure keys are loaded
    const rzp = new Razorpay({
      key_id: (process.env.RAZORPAY_KEY_ID || '').trim(),
      key_secret: (process.env.RAZORPAY_KEY_SECRET || '').trim(),
    });

    if (!rzp.key_id) throw new Error('Razorpay Key ID is missing');

    // 1. Verify signature
    const secret = rzp.key_secret;
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto.createHmac('sha256', secret).update(body.toString()).digest('hex');

    if (expectedSignature !== razorpay_signature) {
      console.error('[RAZORPAY] Invalid signature');
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    // 2. Find the pending subscription
    const subscription = await Subscription.findOne({
      upiTransactionId: razorpay_order_id,
      user: req.user._id,
      status: 'pending',
    });
    
    if (!subscription) {
      return res.status(404).json({ success: false, message: 'Pending subscription not found' });
    }

    // 3. Activate subscription
    const now = new Date();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + PLANS[subscription.plan].durationDays);

    // Save the actual payment ID now that it's verified
    subscription.upiTransactionId = razorpay_payment_id;
    subscription.status = 'verified';
    subscription.activatedAt = now;
    subscription.expiresAt = expiresAt;
    await subscription.save();

    // 4. Update user's premium status
    await User.findByIdAndUpdate(req.user._id, {
      premiumPlan: {
        planId: subscription._id,
        activatedAt: now,
        expiresAt,
        isActive: true,
      },
    });

    // 5. Mark user's active properties as premium
    await Property.updateMany(
      { owner: req.user._id, status: 'active' },
      { isPremium: true, premiumTier: 'featured' }
    );

    res.json({
      success: true,
      message: `🎉 ${PLANS[subscription.plan].name} activated! Your properties are now boosted until ${expiresAt.toDateString()}.`,
      subscription,
      expiresAt,
    });
  } catch (e) {
    console.error('RAZORPAY_VERIFY_ERROR:', e);
    next(e);
  }
});

module.exports = router;
