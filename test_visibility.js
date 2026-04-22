const mongoose = require('mongoose');
const Property = require('./server/src/models/Property');
const User = require('./server/src/models/User');
require('dotenv').config({ path: './server/.env' });

async function test() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Find one verified and one unverified property
  const verified = await Property.findOne({ isVerified: true, status: 'active' });
  const unverified = await Property.findOne({ isVerified: false, status: 'active' });

  console.log('\n--- DATA STATE ---');
  console.log('Verified Property ID:', verified?._id);
  console.log('Unverified Property ID:', unverified?._id);

  // Re-simulate the logic from getProperties (list view)
  const filterCommon = { status: 'active', isVerified: true };
  const filterAdmin = { status: 'active' };

  const commonCount = await Property.countDocuments(filterCommon);
  const adminCount = await Property.countDocuments(filterAdmin);

  console.log('\n--- LIST VIEW TEST ---');
  console.log('Common User sees:', commonCount, 'properties');
  console.log('Admin sees:', adminCount, 'properties');

  if (unverified) {
    const isUnverifiedFoundByCommon = await Property.findOne({ _id: unverified._id, ...filterCommon });
    console.log('Is unverified found by common user in list?', !!isUnverifiedFoundByCommon);
  }

  // Re-simulate single property access
  console.log('\n--- DETAIL VIEW TEST (Unverified) ---');
  if (unverified) {
      const isAdmin = false;
      const isOwner = false;
      const canAccess = unverified.status === 'active' && unverified.isVerified;
      console.log('Common user can access unverified?', canAccess);
  }

  await mongoose.disconnect();
}

test();
