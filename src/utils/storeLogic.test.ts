import test from 'node:test';
import assert from 'node:assert/strict';
import { INSTAGRAM_PROFILE_URL, PRODUCTS } from '../data/products';
import {
  buildInstagramOrderMessage,
  formatINR,
  formatStockLabel,
  getFirstAvailableSize,
  getTotalStock,
} from './storeLogic';

test('formatINR formats Indian rupee currency accurately', () => {
  assert.equal(formatINR(699), '₹699');
  assert.equal(formatINR(1499), '₹1,499');
  assert.equal(formatINR(0), '₹0');
  assert.equal(formatINR(-10), '₹0');
});

test('Vahayil Vakkachan stock matches 15 total and S:3 M:5 L:4 XL:2 XXL:1', () => {
  const tee = PRODUCTS[0];
  assert.equal(tee.title, 'Vahayil Vakkachan Oversized Tee');
  assert.equal(tee.priceInr, 699);
  assert.equal(getTotalStock(tee.stockBySize), 15);
  assert.deepEqual(tee.stockBySize, { S: 3, M: 5, L: 4, XL: 2, XXL: 1 });
  assert.equal(formatStockLabel(15), '15 pieces available');
  assert.equal(formatStockLabel(3, 'S'), 'S: 3 left');
  assert.equal(formatStockLabel(5, 'M'), 'M: 5 left');
  assert.equal(formatStockLabel(4, 'L'), 'L: 4 left');
  assert.equal(formatStockLabel(2, 'XL'), 'XL: 2 left');
  assert.equal(formatStockLabel(1, 'XXL'), 'XXL: 1 left');
  assert.equal(formatStockLabel(0, 'XL'), 'XL: Sold out');
});

test('getFirstAvailableSize picks preferred size when available or falls back cleanly', () => {
  assert.equal(
    getFirstAvailableSize({ S: 3, M: 5, L: 4, XL: 2, XXL: 1 }, 'L'),
    'L'
  );
  assert.equal(
    getFirstAvailableSize({ S: 0, M: 5, L: 0, XL: 2, XXL: 1 }, 'L'),
    'M'
  );
});

test('buildInstagramOrderMessage formats ready-to-send Instagram DM text', () => {
  const tee = PRODUCTS[0];
  assert.equal(
    buildInstagramOrderMessage(tee, 'L'),
    "Hi ROUND! I'd like to order: Vahayil Vakkachan Oversized Tee | Size: L | Price: ₹699"
  );
  assert.equal(
    buildInstagramOrderMessage(tee, 'XL'),
    "Hi ROUND! I'd like to order: Vahayil Vakkachan Oversized Tee | Size: XL | Price: ₹699"
  );
});

test('Instagram profile URL matches official ROUND handle link', () => {
  assert.equal(
    INSTAGRAM_PROFILE_URL,
    'https://www.instagram.com/round.in_?cnvx=b3FjZmV6Y25rZ3Rx'
  );
});
