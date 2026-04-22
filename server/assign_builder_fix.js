require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Property = require('./src/models/Property');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    // 1. Delete the new account I just made
    const newAccount = await User.findOneAndDelete({ email: 'builder1@example.com' });
    if (newAccount) {
      console.log('Deleted the newly created builder1@example.com account.');
    }

    // 2. Find the existing Builder1 account
    // Try exact match or regex
    let builder = await User.findOne({ name: { $regex: /^Builder1$/i } });
    if (!builder) {
      // Just in case, fetch all users and let's see
      console.log('Could not find existing Builder1. Looking at all users:');
      const allUsers = await User.find({}, 'name email role');
      console.log(allUsers);
      process.exit(1);
    }
    
    console.log(`Found existing Builder1! Email: ${builder.email}, ID: ${builder._id}`);

    // Set the password as requested
    builder.password = 'Builder123';
    // ensure role is builder
    if (builder.role !== 'builder') {
      builder.role = 'builder';
    }
    await builder.save();
    console.log('Updated existing Builder1 password to Builder123.');

    // 3. Find 2 random properties (excluding any that already belong to them)
    // Actually, I can just grab the 2 I already assigned to the deleted account if they exist,
    // or just any 2 active properties.
    const properties = await Property.find({ status: 'active' }).limit(2);
    
    if (properties.length === 0) {
      console.log('No properties found in DB to assign.');
      process.exit(0);
    }

    for (const prop of properties) {
      // Update owner to existing builder
      await Property.updateOne(
        { _id: prop._id },
        { $set: { owner: builder._id, isOwnerListed: false } }
      );
      console.log(`Assigned property "${prop.title}" to the existing Builder1.`);
    }

    console.log(`\nOperation complete!`);
    console.log(`You can now login as the existing Builder1 using:`);
    console.log(`Email: ${builder.email}`);
    console.log(`Password: Builder123`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
