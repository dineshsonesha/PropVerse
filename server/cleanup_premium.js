require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Property = require('./src/models/Property');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    const properties = await Property.find().populate('owner');
    let fixedCount = 0;

    for (const prop of properties) {
      if (!prop.owner) continue;
      
      const owner = prop.owner;
      const hasActiveSub = owner.premiumPlan && owner.premiumPlan.isActive && new Date(owner.premiumPlan.expiresAt) > new Date();

      if (prop.isPremium && !hasActiveSub) {
        // Fix: Property is marked premium, but owner has no active sub
        await Property.updateOne(
          { _id: prop._id },
          { $set: { isPremium: false }, $unset: { premiumTier: "" } }
        );
        console.log(`Removed stale Premium tag from property: "${prop.title}"`);
        fixedCount++;
      }
    }

    console.log(`\nCleanup complete. Fixed ${fixedCount} properties.`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
