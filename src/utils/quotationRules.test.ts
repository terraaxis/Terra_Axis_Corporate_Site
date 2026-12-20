import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getIncotermsForFreightMode,
  getPackagingOptionsForProduct,
  buildQuoteUrl,
} from './quotationRules';
import { buildWhatsAppMessage, buildWhatsAppUrl } from './whatsapp';

test('packaging preferences filter accurately per commodity', () => {
  const bitumen = getPackagingOptionsForProduct('bitumen');
  assert.ok(bitumen.includes('Drums'));
  assert.ok(!bitumen.includes('Standard Bags'));

  const chrome = getPackagingOptionsForProduct('chrome-ore');
  assert.ok(chrome.includes('Bulk'));
  assert.ok(chrome.includes('Jumbo Bags'));
  assert.ok(!chrome.includes('Drums'));

  const sulphur = getPackagingOptionsForProduct('sulphur');
  assert.ok(sulphur.includes('Standard Bags'));
  assert.ok(!sulphur.includes('Drums'));

  const other = getPackagingOptionsForProduct('other-minerals');
  assert.ok(other.includes('Drums'));
  assert.ok(other.includes('Standard Bags'));

  const unknown = getPackagingOptionsForProduct('unknown-product');
  assert.ok(unknown.includes('Drums'));
  assert.ok(unknown.includes('Standard Bags'));
});

test('Incoterms hide FOB, CFR, and CIF for Road and Air freight modes', () => {
  const road = getIncotermsForFreightMode('Road');
  assert.ok(!road.includes('FOB'));
  assert.ok(!road.includes('CFR'));
  assert.ok(!road.includes('CIF'));
  assert.ok(road.includes('EXW'));
  assert.ok(road.includes('DDP'));

  const air = getIncotermsForFreightMode('Air');
  assert.ok(!air.includes('FOB'));
  assert.ok(!air.includes('CFR'));
  assert.ok(!air.includes('CIF'));

  const sea = getIncotermsForFreightMode('Sea');
  assert.ok(sea.includes('FOB'));
  assert.ok(sea.includes('CFR'));
  assert.ok(sea.includes('CIF'));

  const recommended = getIncotermsForFreightMode('Supplier Recommendation');
  assert.ok(recommended.includes('CIF'));

  const empty = getIncotermsForFreightMode('');
  assert.ok(!empty.includes('FOB'));
  assert.ok(!empty.includes('CFR'));
  assert.ok(!empty.includes('CIF'));
});

test('contextual WhatsApp messages encode properly for all 6 templates', () => {
  assert.ok(buildWhatsAppMessage('general').includes('products and services'));
  assert.ok(buildWhatsAppMessage('mineral').includes('mineral and commodity'));
  assert.ok(buildWhatsAppMessage('technical').includes('technical services'));
  assert.ok(buildWhatsAppMessage('china').includes('Sourcing on Demand'));
  assert.ok(buildWhatsAppMessage('product', 'Sulphur').includes('Sulphur'));
  assert.ok(buildWhatsAppMessage('service', 'False Ceiling').includes('False Ceiling'));

  const url = buildWhatsAppUrl('product', 'Chrome Ore');
  assert.ok(url.startsWith('https://wa.me/971586425788?text='));
  assert.ok(url.includes('Chrome%20Ore'));

  assert.ok(buildWhatsAppMessage('product', '').includes('your commodity'));
  assert.ok(buildWhatsAppMessage('product', '   ').includes('your commodity'));
  const sanitized = buildWhatsAppMessage('product', '<script>alert(1)</script>');
  assert.ok(!sanitized.includes('<script>'));
  assert.ok(!sanitized.includes('alert'));
});

test('buildQuoteUrl produces clean preselection query strings', () => {
  assert.equal(
    buildQuoteUrl({ type: 'minerals', product: 'sulphur', entity: 'gulf-minerals' }),
    '/request-quote?type=minerals&entity=gulf-minerals&product=sulphur'
  );
  assert.equal(
    buildQuoteUrl({ type: 'technical', service: 'false-ceiling' }),
    '/request-quote?type=technical&service=false-ceiling'
  );
});
