const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Property = require('../models/Property');
const Project = require('../models/Project');
const connectDB = require('../config/db');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '../../.env') });

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing properties/users...');
    await Property.deleteMany();
    await User.deleteMany();
    
    // Create users (Builder, Owners, Agents)
    const admin = await User.create({ name: 'Admin User', email: 'admin@realestate.com', password: 'password123', role: 'admin', isVerified: true });
    const owner1 = await User.create({ name: 'Rahul Sharma', email: 'rahul.owner@example.com', password: 'password123', role: 'seller', phone: '9876543210', isVerified: true });
    const agent1 = await User.create({ name: 'Priya Patel (Agent)', email: 'priya.agent@example.com', password: 'password123', role: 'agent', agencyName: 'Prime Realty', phone: '9876543211', isVerified: true, premiumPlan: { isActive: true, expiresAt: new Date(Date.now() + 30*24*60*60*1000), planType: 'gold' }});

    console.log('Creating sample properties...');
    const properties = [
      {
        title: 'Luxurious 3 BHK Sea-facing Apartment',
        description: 'Stunning 3 BHK apartment with unobstructed sea views. Features premium Italian marble flooring, modular kitchen, and exclusive club access. Ready to move.',
        type: 'flat',
        listingType: 'buy',
        price: 35000000,
        area: 1850,
        bedrooms: 3,
        bathrooms: 3,
        address: { state: 'Maharashtra', city: 'Mumbai', locality: 'Worli', zipcode: '400018' },
        location: { type: 'Point', coordinates: [72.8146, 19.0169] }, // Lng, Lat
        amenities: ['Swimming Pool', 'Gymnasium', '24x7 Security', 'Sea View', 'Club House', 'Power Backup'],
        images: [
          { url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200' },
          { url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1200' },
          { url: 'https://images.unsplash.com/photo-1556912173-3bb406ef7e77?auto=format&fit=crop&q=80&w=1200' }
        ],
        status: 'active',
        owner: owner1._id,
        isVerified: true,
        isPremium: true,
        views: 1240
      },
      {
        title: 'Modern 2 BHK Flat for Rent in IT Hub',
        description: 'Semi-furnished 2 BHK apartment ideal for tech professionals. Walking distance to major IT parks. Includes ACs, wardrobes, and a modular kitchen.',
        type: 'flat',
        listingType: 'rent',
        price: 45000,
        area: 1200,
        bedrooms: 2,
        bathrooms: 2,
        address: { state: 'Karnataka', city: 'Bangalore', locality: 'Whitefield', zipcode: '560066' },
        location: { type: 'Point', coordinates: [77.7499, 12.9698] },
        amenities: ['Gymnasium', 'Power Backup', 'Lift', 'Vastu Compliant', 'Park'],
        images: [
          { url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=1200' },
          { url: 'https://images.unsplash.com/photo-1502672260266-1c1f2d9368ce?auto=format&fit=crop&q=80&w=1200' }
        ],
        status: 'active',
        owner: agent1._id,
        isVerified: true,
        views: 530
      },
      {
        title: 'Premium 4 BHK Villa with Private Pool',
        description: 'Exclusive gated community villa featuring a private heated pool, landscaped garden, home theatre, and modern smart home automation.',
        type: 'villa',
        listingType: 'buy',
        price: 85000000,
        area: 4500,
        bedrooms: 4,
        bathrooms: 5,
        address: { state: 'Delhi', city: 'Delhi', locality: 'Vasant Vihar', zipcode: '110057' },
        location: { type: 'Point', coordinates: [77.1610, 28.5603] },
        amenities: ['Private Pool', 'Home Theatre', 'Smart Home', 'Garden', 'Servant Room', 'Gated Community'],
        images: [
          { url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1200' },
          { url: 'https://images.unsplash.com/photo-1600607687931-cecebd802404?auto=format&fit=crop&q=80&w=1200' }
        ],
        status: 'active',
        owner: owner1._id,
        isVerified: true,
        isPremium: true,
        views: 3200
      },
      {
        title: 'Commercial Office Space in Cyber City',
        description: 'Fully furnished, plug-and-play office space accommodating up to 50 employees. Includes conference rooms, cafeteria, and central AC.',
        type: 'commercial',
        listingType: 'rent',
        price: 250000,
        area: 3200,
        bedrooms: 0,
        bathrooms: 4,
        address: { state: 'Haryana', city: 'Gurugram', locality: 'Cyber City', zipcode: '122002' },
        location: { type: 'Point', coordinates: [77.0858, 28.4901] },
        amenities: ['Central AC', 'Cafeteria', 'Conference Room', 'Reserved Parking', '24x7 Security', 'Internet connectivity'],
        images: [
          { url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1200' },
          { url: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&q=80&w=1200' }
        ],
        status: 'active',
        owner: agent1._id,
        isVerified: true,
        views: 890
      },
      {
        title: 'Affordable 1 BHK Starter Home',
        description: 'Cozy 1 BHK apartment perfect for bachelors or young couples. Near metro station, markets, and hospitals.',
        type: 'flat',
        listingType: 'buy',
        price: 4500000,
        area: 650,
        bedrooms: 1,
        bathrooms: 1,
        address: { state: 'Maharashtra', city: 'Pune', locality: 'Hinjewadi', zipcode: '411057' },
        location: { type: 'Point', coordinates: [73.7191, 18.5913] },
        amenities: ['Lift', 'Security', 'Rain Water Harvesting', 'Park'],
        images: [
          { url: 'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&q=80&w=1200' }
        ],
        status: 'active',
        owner: owner1._id,
        isVerified: false,
        views: 450
      },
      {
        title: 'Premium PG for Men - Single / Twin Sharing',
        description: 'Fully furnished PG with AC, WiFi, attached bath, daily housekeeping, and 3-time meals. No brokerage!',
        type: 'flat',
        listingType: 'pg',
        price: 15000,
        area: 250,
        bedrooms: 1,
        bathrooms: 1,
        address: { state: 'Telangana', city: 'Hyderabad', locality: 'Gachibowli', zipcode: '500032' },
        location: { type: 'Point', coordinates: [78.3585, 17.4399] },
        amenities: ['WiFi', 'Food Included', 'AC', 'Housekeeping', 'Laundry', 'CCTV'],
        images: [
          { url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&q=80&w=1200' }
        ],
        status: 'active',
        owner: agent1._id,
        isVerified: true,
        views: 120
      }
    ];

    for (const p of properties) {
      await Property.create(p);
    }
    console.log('✅ Successfully seeded 6 sample properties and 3 test users.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Data Seeding Failed:', error);
    process.exit(1);
  }
};

seedData();
