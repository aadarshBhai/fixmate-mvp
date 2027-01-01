import bcrypt from 'bcryptjs';
import { app } from './app';
import { connectDB, disconnectDB } from './config/db';
import { env } from './config/env';
import { ServiceCategory } from './models/ServiceCategory';
import { User } from './models/User';
import { DEFAULT_REPAIR_CATEGORIES } from './constants/domain';

async function ensureDefaultCategories() {
  // Standard repair categories metadata only — zero fake profiles, bookings, or reviews.
  for (const cat of DEFAULT_REPAIR_CATEGORIES) {
    await ServiceCategory.updateOne(
      { slug: cat.slug },
      { $setOnInsert: { ...cat, isActive: true } },
      { upsert: true }
    );
  }
}

async function ensureEmbeddedDevAdmin() {
  if (!env.useEmbeddedMongo || !env.adminEmail || !env.adminPassword) return;
  const email = env.adminEmail.toLowerCase().trim();
  const exists = await User.exists({ email });
  if (exists) return;

  const passwordHash = await bcrypt.hash(env.adminPassword, 12);
  await User.create({
    name: env.adminName,
    email,
    phone: env.adminPhone || '9000000000',
    passwordHash,
    role: 'admin',
    city: 'Bengaluru',
    isActive: true,
  });
  console.log(`Provisioned dev-preview admin account from .env: ${email}`);
}

async function bootstrap() {
  try {
    await connectDB();
    await ensureDefaultCategories();
    await ensureEmbeddedDevAdmin();

    const server = app.listen(env.port, '127.0.0.1', () => {
      console.log(`FixMate API running at http://127.0.0.1:${env.port}`);
    });

    const shutdown = async () => {
      server.close();
      await disconnectDB();
      process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('Failed to start FixMate API:', err instanceof Error ? err.message : err);
    console.error(
      'Check that MongoDB is running and MONGODB_URI in fixmate/backend/.env is configured correctly.'
    );
    process.exit(1);
  }
}

bootstrap();
