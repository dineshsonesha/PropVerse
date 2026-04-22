require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Property = require('./src/models/Property');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    // 1. Create or Find Builder1
    let builder = await User.findOne({ email: 'builder1@example.com' });
    if (!builder) {
      builder = new User({
        name: 'Builder1',
        email: 'builder1@example.com',
        password: 'Builder123',
        role: 'builder',
        phone: '9876543210',
        isVerified: true,
        isActive: true,
        agencyName: 'Builder1 Constructions'
      });
      await builder.save();
      console.log('Created Builder1 successfully.');
    } else {
      console.log('Builder1 already exists.');
      // Update password just to be 100% sure it matches the prompt
      builder.name = 'Builder1';
      builder.password = 'Builder123';
      await builder.save();
    }

    // 2. Find 2 random properties
    const properties = await Property.find({ status: 'active' }).limit(2);
    
    if (properties.length === 0) {
      console.log('No properties found in DB to assign.');
      process.exit(0);
    }

    for (const prop of properties) {
      // Update owner to builder1
      await Property.updateOne(
        { _id: prop._id },
        { $set: { owner: builder._id, isOwnerListed: false } }
      );
      console.log(`Assigned property "${prop.title}" to Builder1.`);
    }

    console.log('Operation complete. You can now login as builder1@example.com with password Builder123');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
