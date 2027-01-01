const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config();

const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@lectura.com',
    password: 'password123',
    role: 'admin',
  },
  {
    name: 'Rahul Sharma',
    email: 'rahul@lectura.com',
    password: 'password123',
    role: 'instructor',
  },
  {
    name: 'Priya Verma',
    email: 'priya@lectura.com',
    password: 'password123',
    role: 'instructor',
  },
  {
    name: 'Arjun Mehta',
    email: 'arjun@lectura.com',
    password: 'password123',
    role: 'instructor',
  },
  {
    name: 'Sneha Patel',
    email: 'sneha@lectura.com',
    password: 'password123',
    role: 'instructor',
  },
  {
    name: 'Vikram Singh',
    email: 'vikram@lectura.com',
    password: 'password123',
    role: 'instructor',
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB for seeding...');

    for (const userData of sampleUsers) {
      const exists = await User.findOne({ email: userData.email });
      if (exists) {
        console.log(`Skipped (already exists): ${userData.email}`);
      } else {
        await User.create(userData);
        console.log(`Created ${userData.role}: ${userData.name} (${userData.email})`);
      }
    }

    console.log('\nSeed complete! Default credentials:');
    console.log('  Admin:      admin@lectura.com / password123');
    console.log('  Instructor: rahul@lectura.com / password123');
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();
