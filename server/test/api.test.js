const assert = require('node:assert/strict');
const { after, test } = require('node:test');
const app = require('../src/app');
const User = require('../src/models/user.model');
const { Equipment } = require('../src/models/equipment.model');

const server = app.listen(0);
const baseUrl = new Promise((resolve) => {
  server.once('listening', () => {
    resolve(`http://127.0.0.1:${server.address().port}`);
  });
});

after(() => new Promise((resolve, reject) => {
  server.close((error) => error ? reject(error) : resolve());
}));

test('health endpoint reports API availability without a database connection', async () => {
  const response = await fetch(`${await baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('unknown API routes return a clear not-found response', async () => {
  const response = await fetch(`${await baseUrl}/api/not-a-route`);
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { message: 'The requested API resource was not found.' });
});

test('equipment schema rejects an unsupported category and invalid price', () => {
  const item = new Equipment({
    name: 'Test equipment',
    description: 'This listing has a sufficiently long description.',
    brand: 'FitGear',
    category: 'Other',
    condition: 'Good',
    price: -1,
    imageUrl: 'https://example.com/equipment.jpg',
    location: 'Sofia',
    owner: '507f1f77bcf86cd799439011'
  });

  const error = item.validateSync();
  assert.ok(error);
  assert.ok(error.errors.category);
  assert.ok(error.errors.price);
});

test('equipment schema accepts apparel listings', () => {
  const item = new Equipment({
    name: 'Training Leggings and Top Set',
    description: 'Lightweight stretch activewear set for training and yoga.',
    brand: 'MotionLab',
    category: 'Apparel',
    condition: 'Like new',
    price: 49.99,
    discountPrice: 39.99,
    imageUrl: 'https://example.com/activewear.jpg',
    location: 'Sofia',
    owner: '507f1f77bcf86cd799439011'
  });

  assert.equal(item.validateSync(), undefined);
});

test('equipment schema rejects a discount price equal to the regular price', () => {
  const item = new Equipment({
    name: 'Training Leggings and Top Set',
    description: 'Lightweight stretch activewear set for training and yoga.',
    brand: 'MotionLab',
    category: 'Apparel',
    condition: 'Like new',
    price: 39.99,
    discountPrice: 39.99,
    imageUrl: 'https://example.com/activewear.jpg',
    location: 'Sofia',
    owner: '507f1f77bcf86cd799439011'
  });

  assert.ok(item.validateSync()?.errors.discountPrice);
});

test('user JSON never exposes the stored password hash', () => {
  const user = new User({
    name: 'FitGear Member',
    email: 'member@example.com',
    passwordHash: 'a-hashed-password'
  });

  assert.equal(Object.hasOwn(user.toJSON(), 'passwordHash'), false);
});
