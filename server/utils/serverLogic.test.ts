import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, generateReference } from './reference';
import { hasValidMagicBytes, sanitizeAttachmentFilename } from './fileValidator';
import { contactPayloadSchema, quotationPayloadSchema } from '../validations/enquiry';

test('generateReference uses Asia/Dubai date stamp and unambiguous alphabet', () => {
  const rfqRef = generateReference('RFQ');
  assert.match(rfqRef, /^TAG-RFQ-\d{8}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);

  const enqRef = generateReference('ENQ');
  assert.match(enqRef, /^TAG-ENQ-\d{8}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);

  const refs = new Set();
  for (let i = 0; i < 1000; i++) {
    refs.add(generateReference('RFQ'));
  }
  assert.ok(refs.size > 990, 'References should be mostly unique');
});

test('escapeHtml neutralises HTML injection vectors', () => {
  assert.equal(
    escapeHtml('<script>alert("x")</script>'),
    '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'
  );
});

test('magic-byte signature validator rejects spoofed extensions', () => {
  const realPdf = Buffer.from('%PDF-1.7 sample');
  assert.equal(hasValidMagicBytes(realPdf, '.pdf'), true);

  const spoofedPdf = Buffer.from('not really a pdf');
  assert.equal(hasValidMagicBytes(spoofedPdf, '.pdf'), false);

  const realPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(hasValidMagicBytes(realPng, '.png'), true);
});

test('sanitizeAttachmentFilename strips path traversal and unsafe characters', () => {
  const clean = sanitizeAttachmentFilename('../../my spec (v1).pdf', 0);
  assert.equal(clean, '1_my_spec__v1_.pdf');
});

test('contactPayloadSchema rejects unknown fields and honeypot spam', () => {
  const valid = {
    fullName: 'Tariq Hassan',
    companyName: 'Gulf Trade',
    email: 'tariq@example.com',
    dialCode: '+971',
    mobile: '501234567',
    country: 'United Arab Emirates',
    businessEntity: 'group',
    enquiryType: 'General Enquiry',
    subject: 'Mineral supply discussion',
    message: 'Requesting information on bulk supply options.',
    privacyConsent: true,
    website: '',
    formStartedAt: Date.now() - 5000,
  };
  assert.equal(contactPayloadSchema.safeParse(valid).success, true);
  assert.equal(contactPayloadSchema.safeParse({ ...valid, extra: 'nope' }).success, false);
  assert.equal(contactPayloadSchema.safeParse({ ...valid, website: 'spam.com' }).success, false);
  assert.equal(contactPayloadSchema.safeParse({ ...valid, formStartedAt: 1000000000 }).success, false);
  assert.equal(contactPayloadSchema.safeParse({ ...valid, formStartedAt: Date.now() + 10000 }).success, false);
  assert.equal(contactPayloadSchema.safeParse({ ...valid, formStartedAt: Date.now() - 25 * 60 * 60 * 1000 }).success, false);
});

test('contactPayloadSchema validates businessEntity against enquiryType', () => {
  const valid = {
    fullName: 'Tariq Hassan',
    companyName: 'Gulf Trade',
    email: 'tariq@example.com',
    dialCode: '+971',
    mobile: '501234567',
    country: 'United Arab Emirates',
    businessEntity: 'technical-services',
    enquiryType: 'Technical Services',
    subject: 'MEP enquiry',
    message: 'Request for quotation.',
    privacyConsent: true,
    website: '',
    formStartedAt: Date.now() - 5000,
  };
  assert.equal(contactPayloadSchema.safeParse(valid).success, true);

  const invalidMineralForTechnical = {
    ...valid,
    businessEntity: 'technical-services',
    enquiryType: 'Mineral and Commodity Trading',
  };
  assert.equal(contactPayloadSchema.safeParse(invalidMineralForTechnical).success, false);

  const invalidTechnicalForMinerals = {
    ...valid,
    businessEntity: 'gulf-minerals',
    enquiryType: 'Technical Services',
  };
  assert.equal(contactPayloadSchema.safeParse(invalidTechnicalForMinerals).success, false);
});

test('quotationPayloadSchema requires companyName for Business enquiries', () => {
  const base = {
    requirementType: 'minerals',
    customer: {
      customerType: 'Business',
      fullName: 'Amina Khalid',
      companyName: '',
      email: 'amina@example.com',
      dialCode: '+968',
      mobile: '91234567',
      country: 'Oman',
      city: 'Sohar',
      preferredContactMethod: 'Email',
      remarks: '',
      privacyConsent: true,
    },
    minerals: {
      entity: 'gulf-minerals',
      lines: [
        {
          productSlug: 'sulphur',
          productName: 'Sulphur',
          customProductName: '',
          grade: 'Standard Requirement',
          gradeNotes: '',
          quantity: 500,
          unit: 'Metric Tonnes',
          packaging: 'Bulk',
          purchaseFrequency: 'One-Time',
          deliveryTimeline: '30 Days',
          deliveryDate: '',
          certificates: 'To Be Discussed',
        },
      ],
      shipping: {
        destinationCountry: 'Oman',
        destinationCity: 'Sohar',
        destinationPort: 'Sohar Port',
        preferredOrigin: 'Supplier Recommendation',
        preferredFreight: 'Sea',
        preferredIncoterm: 'CIF',
        namedPlace: 'Sohar Port',
      },
    },
    website: '',
    formStartedAt: Date.now() - 5000,
  };

  assert.equal(quotationPayloadSchema.safeParse(base).success, false);
  const withCompany = {
    ...base,
    customer: { ...base.customer, companyName: 'Oman Industrial LLC' },
  };
  assert.equal(quotationPayloadSchema.safeParse(withCompany).success, true);

  const invalidTimestamp = {
    ...withCompany,
    formStartedAt: Date.now() + 10000,
  };
  assert.equal(quotationPayloadSchema.safeParse(invalidTimestamp).success, false);
});

test('quotationPayloadSchema validates productSlug against known products', () => {
  const base = {
    requirementType: 'minerals',
    customer: {
      customerType: 'Business',
      fullName: 'Amina Khalid',
      companyName: 'Oman Industrial LLC',
      email: 'amina@example.com',
      dialCode: '+968',
      mobile: '91234567',
      country: 'Oman',
      city: 'Sohar',
      preferredContactMethod: 'Email',
      remarks: '',
      privacyConsent: true,
    },
    minerals: {
      entity: 'gulf-minerals',
      lines: [
        {
          productSlug: 'sulphur',
          productName: 'Sulphur',
          customProductName: '',
          grade: 'Standard Requirement',
          gradeNotes: '',
          quantity: 500,
          unit: 'Metric Tonnes',
          packaging: 'Bulk',
          purchaseFrequency: 'One-Time',
          deliveryTimeline: '30 Days',
          deliveryDate: '',
          certificates: 'To Be Discussed',
        },
      ],
      shipping: {
        destinationCountry: 'Oman',
        destinationCity: 'Sohar',
        destinationPort: 'Sohar Port',
        preferredOrigin: 'Supplier Recommendation',
        preferredFreight: 'Sea',
        preferredIncoterm: 'CIF',
        namedPlace: 'Sohar Port',
      },
    },
    website: '',
    formStartedAt: Date.now() - 5000,
  };

  assert.equal(quotationPayloadSchema.safeParse(base).success, true);

  const invalidSlug = {
    ...base,
    minerals: {
      ...base.minerals,
      lines: [
        {
          ...base.minerals.lines[0],
          productSlug: 'nonexistent-product',
        },
      ],
    },
  };
  assert.equal(quotationPayloadSchema.safeParse(invalidSlug).success, false);
});
