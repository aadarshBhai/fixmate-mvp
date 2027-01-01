import mongoose from 'mongoose';
import { env } from '../config/env';
import { ServiceCategory } from '../models/ServiceCategory';
import { DEFAULT_REPAIR_CATEGORIES } from '../constants/domain';

async function seedCategories() {
  await mongoose.connect(env.mongoUri);
  for (const cat of DEFAULT_REPAIR_CATEGORIES) {
    await ServiceCategory.updateOne(
      { slug: cat.slug },
      { $setOnInsert: { ...cat, isActive: true } },
      { upsert: true }
    );
  }
  console.log(`Seeded ${DEFAULT_REPAIR_CATEGORIES.length} repair service categories.`);
  await mongoose.disconnect();
}

seedCategories().catch((err) => {
  console.error('Category seed failed:', err.message);
  process.exit(1);
});
