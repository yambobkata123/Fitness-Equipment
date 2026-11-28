require('dotenv').config();

const mongoose = require('mongoose');
const User = require('./models/user.model');
const { Equipment } = require('./models/equipment.model');
const bcrypt = require('bcryptjs');

async function seed() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required. Copy .env.example to .env and configure it.');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const email = 'demo@fitgear.local';
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      name: 'FitGear Demo',
      email,
      passwordHash: await bcrypt.hash('FitGearDemo2026!', 12)
    });
  }

  const sampleListings = [
    {
      name: 'Adjustable Dumbbell Set',
      description: 'Compact adjustable dumbbells with secure locking collars, ideal for a home strength setup.',
      brand: 'IronPeak',
      category: 'Free Weights',
      condition: 'Like new',
      price: 149.99,
      imageUrl: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1200&q=85',
      location: 'Sofia'
    },
    {
      name: 'Indoor Cycling Bike',
      description: 'Quiet belt-drive indoor bike with adjustable resistance and a comfortable padded seat.',
      brand: 'RideForm',
      category: 'Cardio',
      condition: 'Good',
      price: 279,
      imageUrl: 'https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=85',
      location: 'Plovdiv'
    },
    {
      name: 'Olympic Barbell',
      description: 'Durable 20 kg steel barbell with rotating sleeves, suitable for squats and deadlifts.',
      brand: 'Forge Athletics',
      category: 'Strength',
      condition: 'Good',
      price: 189.5,
      imageUrl: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=85',
      location: 'Varna'
    },
    {
      name: 'Training Leggings & Top Set',
      description: 'Lightweight stretch activewear set with moisture-wicking fabric for training and yoga.',
      brand: 'MotionLab',
      category: 'Apparel',
      condition: 'Like new',
      price: 39.99,
      imageUrl: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=85',
      location: 'Sofia'
    }
  ];

  for (const listing of sampleListings) {
    await Equipment.updateOne(
      { name: listing.name, owner: user.id },
      { $setOnInsert: { ...listing, owner: user.id } },
      { upsert: true }
    );
  }

  console.log(`Seeded demo account ${email} and sample equipment.`);
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error('Database seeding failed:', error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
