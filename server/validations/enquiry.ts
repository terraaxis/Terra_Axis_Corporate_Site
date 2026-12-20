import { z } from 'zod';
import {
  CONTACT_ENQUIRY_TYPES,
  CONTACT_METHODS,
  REQUIREMENT_TYPES,
} from '../../src/data/quotationOptions';
import { PRODUCT_BY_SLUG } from '../../src/data/products';

const requirementTypeValues = REQUIREMENT_TYPES.map((r) => r.id) as [
  'minerals',
  'china',
  'technical',
  'other',
];

const contactMethodValues = [...CONTACT_METHODS] as [string, ...string[]];
const contactEnquiryValues = [...CONTACT_ENQUIRY_TYPES] as [string, ...string[]];

export const contactPayloadSchema = z
  .strictObject({
    fullName: z.string().trim().min(2).max(120),
    companyName: z.string().trim().max(150).optional().default(''),
    email: z.string().trim().email().max(180),
    dialCode: z.string().trim().min(1).max(10),
    mobile: z.string().trim().min(5).max(30),
    country: z.string().trim().min(2).max(100),
    businessEntity: z.enum(['global-resources', 'gulf-minerals', 'technical-services', 'group']),
    enquiryType: z.enum(contactEnquiryValues),
    subject: z.string().trim().min(2).max(180),
    message: z.string().trim().min(5).max(4000),
    privacyConsent: z.literal(true),
    website: z.string().max(0).optional().default(''), // Honeypot must be empty
    formStartedAt: z.number().finite(),
  })
  .superRefine((data, ctx) => {
    const { businessEntity, enquiryType, formStartedAt } = data;

    const technicalServiceEnquiries = ['Technical Services', 'General Enquiry'];
    const mineralEnquiries = [
      'Mineral and Commodity Trading',
      'General Enquiry',
      'Supplier Registration Enquiry',
      'Existing Order Enquiry',
    ];

    if (businessEntity === 'technical-services' && !technicalServiceEnquiries.includes(enquiryType)) {
      ctx.addIssue({
        code: 'custom',
        path: ['businessEntity'],
        message: 'Terra Axis Technical Services is only appropriate for technical service enquiries.',
      });
    }

    if (businessEntity === 'gulf-minerals' && !mineralEnquiries.includes(enquiryType)) {
      ctx.addIssue({
        code: 'custom',
        path: ['businessEntity'],
        message: 'Gulf Minerals is only appropriate for mineral and commodity trading enquiries.',
      });
    }

    if (businessEntity === 'global-resources' && enquiryType === 'Technical Services') {
      ctx.addIssue({
        code: 'custom',
        path: ['businessEntity'],
        message: 'Terra Axis Global Resources is not appropriate for technical service enquiries.',
      });
    }

    const now = Date.now();
    const minTimestamp = 1577836800000; // 2020-01-01
    const maxAgeMs = 24 * 60 * 60 * 1000; // 24 hours

    if (formStartedAt < minTimestamp) {
      ctx.addIssue({
        code: 'custom',
        path: ['formStartedAt'],
        message: 'Invalid form timestamp.',
      });
    }

    if (formStartedAt > now) {
      ctx.addIssue({
        code: 'custom',
        path: ['formStartedAt'],
        message: 'Invalid form timestamp.',
      });
    }

    if (now - formStartedAt > maxAgeMs) {
      ctx.addIssue({
        code: 'custom',
        path: ['formStartedAt'],
        message: 'Form has expired. Please refresh and try again.',
      });
    }
  });

const mineralLineSchema = z
  .strictObject({
    productSlug: z.string().trim().min(1).max(80),
    productName: z.string().trim().min(1).max(120),
    customProductName: z.string().trim().max(120).optional().default(''),
    grade: z.string().trim().max(100),
    gradeNotes: z.string().trim().max(500).optional().default(''),
    quantity: z.number().finite().positive().max(100000000),
    unit: z.string().trim().max(60),
    packaging: z.string().trim().max(60),
    purchaseFrequency: z.string().trim().max(60),
    deliveryTimeline: z.string().trim().max(60),
    deliveryDate: z.string().trim().max(40).optional().default(''),
    certificates: z.string().trim().max(60),
  })
  .superRefine((data, ctx) => {
    const normalizedSlug = data.productSlug.trim().toLowerCase();
    if (!PRODUCT_BY_SLUG[normalizedSlug]) {
      ctx.addIssue({
        code: 'custom',
        path: ['productSlug'],
        message: 'Invalid product selected.',
      });
    }
  });

const chinaLineSchema = z.strictObject({
  productName: z.string().trim().min(1).max(180),
  quantity: z.union([z.string(), z.number()]),
  unit: z.string().trim().max(60),
  preferredBrand: z.string().trim().max(120).optional().default(''),
  customisation: z.string().trim().max(40),
  sampleRequired: z.string().trim().max(40),
  targetBudget: z.string().trim().max(60).optional().default(''),
  currency: z.string().trim().max(16).optional().default('USD'),
  referenceUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || /^https?:\/\/.+/i.test(v), 'URL must start with http:// or https://')
    .optional()
    .default(''),
});

export const quotationPayloadSchema = z
  .strictObject({
    requirementType: z.enum(requirementTypeValues),
    customer: z.strictObject({
      customerType: z.enum(['Business', 'Individual']),
      fullName: z.string().trim().min(2).max(120),
      companyName: z.string().trim().max(150).optional().default(''),
      email: z.string().trim().email().max(180),
      dialCode: z.string().trim().min(1).max(10),
      mobile: z.string().trim().min(5).max(30),
      country: z.string().trim().min(2).max(100),
      city: z.string().trim().max(100).optional().default(''),
      preferredContactMethod: z.enum(contactMethodValues),
      remarks: z.string().trim().max(3000).optional().default(''),
      privacyConsent: z.literal(true),
    }),
    minerals: z
      .strictObject({
        entity: z.enum(['global-resources', 'gulf-minerals', 'recommend']),
        lines: z.array(mineralLineSchema).min(1).max(20),
        shipping: z.strictObject({
          destinationCountry: z.string().trim().max(100),
          destinationCity: z.string().trim().max(120).optional().default(''),
          destinationPort: z.string().trim().max(120).optional().default(''),
          preferredOrigin: z.string().trim().max(100),
          preferredFreight: z.string().trim().max(60),
          preferredIncoterm: z.string().trim().max(40),
          namedPlace: z.string().trim().max(120).optional().default(''),
        }),
      })
      .optional(),
    china: z
      .strictObject({
        category: z.string().trim().max(100),
        lines: z.array(chinaLineSchema).min(1).max(20),
        delivery: z.strictObject({
          destinationCountry: z.string().trim().max(100),
          destinationCity: z.string().trim().max(120).optional().default(''),
          preferredFreight: z.string().trim().max(60),
          requiredDate: z.string().trim().max(40).optional().default(''),
          purchaseFrequency: z.string().trim().max(60),
          additionalRequirements: z.string().trim().max(2000).optional().default(''),
        }),
      })
      .optional(),
    technical: z
      .strictObject({
        entity: z.literal('technical-services'),
        services: z
          .array(
            z.strictObject({
              slug: z.string().trim().min(1).max(120),
              name: z.string().trim().min(1).max(160),
              scopeDetails: z.string().trim().max(1000).optional().default(''),
            })
          )
          .min(1)
          .max(25),
        property: z.strictObject({
          propertyType: z.string().trim().max(80),
          emirate: z.string().trim().max(80),
          community: z.string().trim().max(160).optional().default(''),
        }),
        workType: z.string().trim().max(80),
        scheduling: z.strictObject({
          preferredDate: z.string().trim().max(40).optional().default(''),
          timeSlot: z.string().trim().max(80),
          siteVisit: z.string().trim().max(40),
          materialSupply: z.string().trim().max(60),
          urgency: z.string().trim().max(60),
        }),
      })
      .optional(),
    other: z
      .strictObject({
        category: z.string().trim().max(100),
        preferredEntity: z.string().trim().max(80),
        subject: z.string().trim().min(2).max(180),
        description: z.string().trim().min(5).max(4000),
        estimatedScale: z.string().trim().max(200).optional().default(''),
        location: z.string().trim().max(200).optional().default(''),
        expectedTimeline: z.string().trim().max(120).optional().default(''),
      })
      .optional(),
    website: z.string().max(0).optional().default(''), // Honeypot must be empty
    formStartedAt: z.number().finite(),
  })
  .superRefine((data, ctx) => {
    if (data.customer.customerType === 'Business' && !data.customer.companyName.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['customer', 'companyName'],
        message: 'Company name is required for Business enquiries.',
      });
    }
    if (data.requirementType === 'minerals' && !data.minerals) {
      ctx.addIssue({ code: 'custom', path: ['minerals'], message: 'Minerals details are required.' });
    }
    if (data.requirementType === 'china' && !data.china) {
      ctx.addIssue({ code: 'custom', path: ['china'], message: 'China sourcing details are required.' });
    }
    if (data.requirementType === 'technical' && !data.technical) {
      ctx.addIssue({ code: 'custom', path: ['technical'], message: 'Technical service details are required.' });
    }
    if (data.requirementType === 'other' && !data.other) {
      ctx.addIssue({ code: 'custom', path: ['other'], message: 'Requirement details are required.' });
    }

    const now = Date.now();
    const minTimestamp = 1577836800000; // 2020-01-01
    const maxAgeMs = 24 * 60 * 60 * 1000; // 24 hours

    if (data.formStartedAt < minTimestamp) {
      ctx.addIssue({
        code: 'custom',
        path: ['formStartedAt'],
        message: 'Invalid form timestamp.',
      });
    }

    if (data.formStartedAt > now) {
      ctx.addIssue({
        code: 'custom',
        path: ['formStartedAt'],
        message: 'Invalid form timestamp.',
      });
    }

    if (now - data.formStartedAt > maxAgeMs) {
      ctx.addIssue({
        code: 'custom',
        path: ['formStartedAt'],
        message: 'Form has expired. Please refresh and try again.',
      });
    }
  });

export type ContactPayload = z.infer<typeof contactPayloadSchema>;
export type QuotationPayload = z.infer<typeof quotationPayloadSchema>;
