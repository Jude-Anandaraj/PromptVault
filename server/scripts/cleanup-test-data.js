import '../config/env.js';
import mongoose from 'mongoose';
import { connectDB } from '../config/database.js';
import User from '../models/User.js';
import Prompt from '../models/Prompt.js';

// Removes leftover test data from the database in MONGODB_URI, e.g. before a demo.
//
//   npm run cleanup                                          shows what would be deleted (changes nothing)
//   npm run cleanup -- --keep you@example.com                also keeps this account
//   npm run cleanup -- --keep you@example.com --confirm      really deletes
//
// Always kept: the demo accounts from seed-demo.js, every admin, and the --keep accounts
// (use --keep more than once, or separate emails with commas).
// Deleted: every other account together with its prompts, and any prompt tagged
// "postman" or "cypress" (left behind by the API and end-to-end tests).

const DEMO_EMAILS = [
  'alex.demo@example.com',
  'priya.demo@example.com',
  'sam.demo@example.com',
  'admin.demo@example.com'
];
const TEST_TAGS = [/^postman$/i, /^cypress$/i];

const args = process.argv.slice(2);
const confirm = args.includes('--confirm');
const keepEmails = new Set(DEMO_EMAILS);
for (let i = 0; i < args.length; i++) {
  let value;
  if (args[i] === '--keep') value = args[++i] ?? '';
  else if (args[i].startsWith('--keep=')) value = args[i].slice('--keep='.length);
  else if (args[i] !== '--confirm') {
    console.error(`Unknown option: ${args[i]}`);
    console.error('Usage: npm run cleanup -- [--keep you@example.com] [--confirm]');
    process.exit(1);
  }
  if (value === undefined) continue;
  if (!value || value.startsWith('--')) {
    console.error('--keep needs an email address, e.g. --keep you@example.com');
    process.exit(1);
  }
  for (const email of value.split(',')) {
    if (email.trim()) keepEmails.add(email.trim().toLowerCase());
  }
}

await connectDB();

const users = await User.find().sort({ createdAt: 1 });
const promptCounts = new Map(
  (await Prompt.aggregate([{ $group: { _id: '$userId', count: { $sum: 1 } } }])).map((row) => [
    String(row._id),
    row.count
  ])
);
const isKept = (user) => keepEmails.has(user.email) || user.role === 'admin';
const keep = users.filter(isKept);
const remove = users.filter((user) => !isKept(user));
const removeIds = remove.map((user) => user._id);

// Test prompts written by accounts that stay (their other prompts stay too).
const testPrompts = await Prompt.find({ tags: { $in: TEST_TAGS }, userId: { $nin: removeIds } });

const row = (user) => ({
  name: user.name,
  email: user.email,
  role: user.role,
  prompts: promptCounts.get(String(user._id)) || 0,
  created: user.createdAt.toISOString().slice(0, 10)
});

console.log(`\nDatabase: ${mongoose.connection.host}/${mongoose.connection.name}`);
console.log(`\nAccounts to KEEP (${keep.length}):`);
console.table(keep.map(row));
console.log(`\nAccounts to DELETE, with their prompts (${remove.length}):`);
if (remove.length) console.table(remove.map(row));
else console.log('  none');
console.log(`\nTest prompts to DELETE from accounts that stay (${testPrompts.length}):`);
if (testPrompts.length) console.table(testPrompts.map((p) => ({ title: p.title, tags: p.tags.join(', ') })));
else console.log('  none');

const missing = [...keepEmails].filter((email) => !users.some((user) => user.email === email));
if (missing.length) console.log(`\nNote: no account uses ${missing.join(', ')}.`);

if (!confirm) {
  console.log('\nNothing was deleted. Check the lists above, then run again with --confirm to delete.');
} else {
  const fromAccounts = await Prompt.deleteMany({ userId: { $in: removeIds } });
  const tagged = await Prompt.deleteMany({ _id: { $in: testPrompts.map((p) => p._id) } });
  const accounts = await User.deleteMany({ _id: { $in: removeIds } });
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const prompts = fromAccounts.deletedCount + tagged.deletedCount;
  console.log(`\nDeleted ${plural(accounts.deletedCount, 'account')} and ${plural(prompts, 'prompt')}.`);
}

await mongoose.disconnect();
