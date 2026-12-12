import test from 'node:test';
import assert from 'node:assert/strict';

import { DEFAULT_CHECKOUT_URL, DEFAULT_LICENSE_API } from '../src/license.js';

test('default checkout URL points to kestreldevtools.site and Creem license API is configured by default', () => {
  assert.equal(DEFAULT_CHECKOUT_URL, 'https://kestreldevtools.site/#software');
  assert.match(DEFAULT_LICENSE_API, /^https:\/\/creem-license-proxy\.kestrel-devtools\.workers\.dev$/);
});
