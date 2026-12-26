// Configure the administrator for the local demo database.
require('../src/config/env');
const { initDatabase, db } = require('../src/config/database');
const auth = require('../src/services/auth.service');

async function setupAdmin() {
  await initDatabase();
  await auth.createOrUpdateAdmin({
    email: process.env.ADMIN_EMAIL || 'admin@dynamic.in',
    password: process.env.ADMIN_PASSWORD || 'Admin@123',
    name: 'Demo Administrator',
    role: 'admin'
  });
}
setupAdmin().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => db.raw.end());
