import test from 'node:test';
import assert from 'node:assert/strict';
import {
  initDatabase,
  saveEnquiry,
  updateEnquiryStatus,
  getEnquiryByReference,
  getRecentEnquiries,
  getPendingEnquiries,
} from './databaseService';

test('databaseService exports required functions', () => {
  assert.ok(typeof initDatabase === 'function');
  assert.ok(typeof saveEnquiry === 'function');
  assert.ok(typeof updateEnquiryStatus === 'function');
  assert.ok(typeof getEnquiryByReference === 'function');
  assert.ok(typeof getRecentEnquiries === 'function');
  assert.ok(typeof getPendingEnquiries === 'function');
});
