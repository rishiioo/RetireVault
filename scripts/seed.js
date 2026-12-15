// seed.js
import mongoose from 'mongoose';
import { User } from './src/models/users.model.js';
import { Account } from './src/models/accounts.model.js';
import { Asset } from './src/models/assets.model.js';

export default async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/retirevault';
  await mongoose.connect(uri);

  // Clear collections
  await User.deleteMany({});
  await Account.deleteMany({});
  await Asset.deleteMany({});

  // Create users
  const admin = new User({ email: 'admin@retirevault.test', password: 'Admin123!', fullName: 'System Admin', role: 'admin', status: 'active' });
  const investor1 = new User({ email: 'investor1@retirevault.test', password: 'Investor123!', fullName: 'Alice Investor', role: 'investor', status: 'active' });
  const investor2 = new User({ email: 'investor2@retirevault.test', password: 'Investor123!', fullName: 'Bob Investor', role: 'investor', status: 'active' });

  await admin.save();
  await investor1.save();
  await investor2.save();

  // Create accounts
  await Account.create([
    { userId: investor1._id, accountType: 'standard', currency: 'USD', status: 'active', cashBalanceMinor: 500000, reservedCashMinor: 0 },
    { userId: investor2._id, accountType: 'standard', currency: 'USD', status: 'active', cashBalanceMinor: 1000000, reservedCashMinor: 0 },
  ]);

  // Create assets
  await Asset.create([
    { symbol: 'GOLD', name: 'Physical Gold Bullion', assetClass: 'gold', status: 'active', currentValuationMinor: 200000 },
    { symbol: 'BTC', name: 'Bitcoin', assetClass: 'digital', status: 'active', currentValuationMinor: 6500000 },
  ]);

  console.log('Seed data created successfully');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
