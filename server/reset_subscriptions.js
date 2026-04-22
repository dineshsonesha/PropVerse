const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./src/models/User');
const Subscription = require('./src/models/Subscription');
const Property = require('./src/models/Property');

const reset = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected.');

    console.log('Clearing all Subscriptions...');
    await Subscription.deleteMany({});

    console.log('Resetting all User premium statuses...');
    await User.updateMany({}, {
      premiumPlan: {
        planId: null,
        activatedAt: null,
        expiresAt: null,
        isActive: false
      }
    });

    console.log('Resetting all Property premium statuses...');
    await Property.updateMany({}, {
      isPremium: false,
      premiumTier: 'none'
    });

    console.log('✅ Database reset complete. All users are now non-premium.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during reset:', error);
    process.exit(1);
  }
};

reset();
