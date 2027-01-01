import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { User } from '../models/User';
import { ServiceCategory } from '../models/ServiceCategory';
import { DEFAULT_REPAIR_CATEGORIES } from '../constants/domain';

async function seedAdmin() {
  if (!env.adminEmail || !env.adminPassword) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before running seed:admin.');
  }
  if (env.adminPassword.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
  }

  await mongoose.connect(env.mongoUri);
  console.log(`Connected to MongoDB: ${mongoose.connection.name}`);

  const email = env.adminEmail.toLowerCase().trim();
  const existing = await User.findOne({ email });
  const passwordHash = await bcrypt.hash(env.adminPassword, 12);

  if (existing) {
    if (existing.role !== 'admin') {
      throw new Error(`A non-admin account already uses ${email}. Refusing to overwrite.`);
    }
    existing.name = env.adminName;
    existing.passwordHash = passwordHash;
    if (env.adminPhone) existing.phone = env.adminPhone;
    await existing.save();
    console.log(`Updated existing admin account: ${email}`);
  } else {
    await User.create({
      name: env.adminName,
      email,
      phone: env.adminPhone || '9000000000',
      passwordHash,
      role: 'admin',
      city: 'Bengaluru',
      isActive: true,
    });
    console.log(`Created admin account: ${email}`);
  }

  // Also ensure core service categories exist (metadata only — zero fake profiles/reviews/bookings)
  for (const cat of DEFAULT_REPAIR_CATEGORIES) {
    await ServiceCategory.updateOne(
      { slug: cat.slug },
      { $setOnInsert: { ...cat, isActive: true } },
      { upsert: true }
    );
  }
  console.log('Verified default repair service categories.');

  await mongoose.disconnect();
}

seedAdmin().catch((err) => {
  console.error('Admin seed failed:', err.message);
  process.exit(1);
});
