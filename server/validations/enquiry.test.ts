import test from 'node:test';
import assert from 'node:assert/strict';
import { contactPayloadSchema, quotationPayloadSchema } from './enquiry';

test('contactPayloadSchema validates all required fields', () => {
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

  const missingEmail = { ...valid, email: '' };
  assert.equal(contactPayloadSchema.safeParse(missingEmail).success, false);

  const invalidEmail = { ...valid, email: 'not-an-email' };
  assert.equal(contactPayloadSchema.safeParse(invalidEmail).success, false);
});

test('quotationPayloadSchema validates minerals requirement type', () => {
  const valid = {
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
  assert.equal(quotationPayloadSchema.safeParse(valid).success, true);

  const missingMinerals = { ...valid, minerals: undefined };
  assert.equal(quotationPayloadSchema.safeParse(missingMinerals).success, false);
});

test('quotationPayloadSchema validates technical requirement type', () => {
  const valid = {
    requirementType: 'technical',
    customer: {
      customerType: 'Individual',
      fullName: 'Sara Ahmed',
      companyName: '',
      email: 'sara@example.com',
      dialCode: '+971',
      mobile: '551234567',
      country: 'United Arab Emirates',
      city: 'Dubai',
      preferredContactMethod: 'WhatsApp',
      remarks: '',
      privacyConsent: true,
    },
    technical: {
      entity: 'technical-services',
      services: [
        {
          slug: 'plumbing-and-sanitary-installation',
          name: 'Plumbing and Sanitary Installation',
          scopeDetails: 'New bathroom installation',
        },
      ],
      property: {
        propertyType: 'Apartment',
        emirate: 'Dubai',
        community: 'Downtown',
      },
      workType: 'New Installation',
      scheduling: {
        preferredDate: '2025-01-15',
        timeSlot: 'Morning (08:00–12:00)',
        siteVisit: 'Required',
        materialSupply: 'Service Provider',
        urgency: 'Within 7 Days',
      },
    },
    website: '',
    formStartedAt: Date.now() - 5000,
  };
  assert.equal(quotationPayloadSchema.safeParse(valid).success, true);

  const missingTechnical = { ...valid, technical: undefined };
  assert.equal(quotationPayloadSchema.safeParse(missingTechnical).success, false);
});

test('quotationPayloadSchema validates china requirement type', () => {
  const valid = {
    requirementType: 'china',
    customer: {
      customerType: 'Business',
      fullName: 'Li Wei',
      companyName: 'China Trading Co',
      email: 'li@example.com',
      dialCode: '+86',
      mobile: '13800138000',
      country: 'China',
      city: 'Shanghai',
      preferredContactMethod: 'Email',
      remarks: '',
      privacyConsent: true,
    },
    china: {
      category: 'Industrial Machinery',
      lines: [
        {
          productName: 'CNC Machine',
          quantity: 1,
          unit: 'Pieces',
          preferredBrand: '',
          customisation: 'Standard',
          sampleRequired: 'No',
          targetBudget: '50000',
          currency: 'USD',
          referenceUrl: '',
        },
      ],
      delivery: {
        destinationCountry: 'United Arab Emirates',
        destinationCity: 'Dubai',
        preferredFreight: 'Sea',
        requiredDate: '2025-02-01',
        purchaseFrequency: 'One-Time',
        additionalRequirements: '',
      },
    },
    website: '',
    formStartedAt: Date.now() - 5000,
  };
  assert.equal(quotationPayloadSchema.safeParse(valid).success, true);

  const missingChina = { ...valid, china: undefined };
  assert.equal(quotationPayloadSchema.safeParse(missingChina).success, false);
});
