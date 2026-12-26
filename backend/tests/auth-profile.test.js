const assert = require('node:assert/strict');
const test = require('node:test');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../src/config/database');
const { env } = require('../src/config/env');
const validate = require('../src/middlewares/validator');
const logger = require('../src/utils/logger');
const { updateProfileRules } = require('../src/validators/auth.validator');
const AuthService = require('../src/services/auth.service');
const {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  UnauthorizedError,
  ValidationError,
} = require('../src/utils/ApiError');

const originalGet = db.get;
const originalRun = db.run;
const originalInfo = logger.info;
env.JWT_SECRET = 'profile-test-secret';
env.JWT_EXPIRES_IN = '1h';
logger.info = () => {};

function createUser(role = 'admin') {
  return bcrypt.hash('CurrentPass123', 10).then((passwordHash) => ({
    id: 42,
    email: 'admin@example.com',
    name: 'Current Name',
    password_hash: passwordHash,
    role,
  }));
}

function mockDatabase(user, duplicateEmail = null) {
  const updates = [];
  db.get = async (query) => {
    if (query.startsWith('SELECT id FROM users WHERE LOWER(email)')) {
      return duplicateEmail;
    }
    return user;
  };
  db.run = async (query, params) => {
    updates.push({ query, params });
    return { changes: 1 };
  };
  return updates;
}

test('authenticated admin profile updates', async (t) => {
  t.after(() => {
    db.get = originalGet;
    db.run = originalRun;
    logger.info = originalInfo;
  });

  await t.test('allows a display-name-only update and scopes it to the token user', async () => {
    const user = await createUser();
    const updates = mockDatabase(user);

    const result = await AuthService.updateOwnProfile(user.id, { name: 'Updated Name' });

    assert.equal(result.user.name, 'Updated Name');
    assert.equal(result.user.email, user.email);
    assert.equal(updates.length, 1);
    assert.equal(updates[0].params[1], 'Updated Name');
    assert.equal(updates[0].params[3], user.id);
    assert.equal(jwt.verify(result.token, env.JWT_SECRET).name, 'Updated Name');
  });

  await t.test('requires the current password and hashes a new password', async () => {
    const user = await createUser();
    const updates = mockDatabase(user);

    await assert.rejects(
      AuthService.updateOwnProfile(user.id, { email: 'new@example.com' }),
      BadRequestError
    );
    await assert.rejects(
      AuthService.updateOwnProfile(user.id, {
        email: 'new@example.com',
        currentPassword: 'wrong-password',
      }),
      UnauthorizedError
    );
    assert.equal(updates.length, 0);

    const result = await AuthService.updateOwnProfile(user.id, {
      email: 'new@example.com',
      currentPassword: 'CurrentPass123',
      newPassword: 'ReplacementPass123',
    });

    assert.equal(result.user.email, 'new@example.com');
    assert.equal(updates.length, 1);
    assert.equal(await bcrypt.compare('ReplacementPass123', updates[0].params[2]), true);
    assert.equal(jwt.verify(result.token, env.JWT_SECRET).email, 'new@example.com');
  });

  await t.test('rejects duplicate email addresses and non-admin accounts', async () => {
    const admin = await createUser();
    mockDatabase(admin, { id: 99 });
    await assert.rejects(
      AuthService.updateOwnProfile(admin.id, {
        email: 'taken@example.com',
        currentPassword: 'CurrentPass123',
      }),
      ConflictError
    );

    const nonAdmin = await createUser('editor');
    mockDatabase(nonAdmin);
    await assert.rejects(
      AuthService.updateOwnProfile(nonAdmin.id, { name: 'Changed Name' }),
      ForbiddenError
    );
  });

  await t.test('validates profile fields without returning submitted passwords', async () => {
    const req = {
      body: {
        name: '',
        email: 'not-an-email',
        currentPassword: 'SensitiveCurrentPassword',
        newPassword: 'short',
      },
    };

    for (const rule of updateProfileRules) {
      await rule.run(req);
    }

    assert.throws(() => validate(req, {}, () => {}), (error) => {
      assert.ok(error instanceof ValidationError);
      assert.equal(JSON.stringify(error.errors).includes('SensitiveCurrentPassword'), false);
      assert.equal(JSON.stringify(error.errors).includes('"value":"short"'), false);
      return true;
    });
  });
});
