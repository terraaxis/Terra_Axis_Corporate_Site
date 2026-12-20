export const REQUIREMENT_TYPES = [
  {
    id: 'minerals',
    title: 'Minerals & Commodity Trading',
    description:
      'Bulk or bagged enquiries for Sulphur, Chrome Ore, Bitumen, Urea, Manganese Ore, Iron Ore and custom minerals.',
  },
  {
    id: 'china',
    title: 'Sourcing on Demand',
    description:
      'Requirement-based procurement, supplier coordination and custom manufacturing enquiries.',
  },
  {
    id: 'technical',
    title: 'Technical Services',
    description:
      'MEP installation, maintenance, interior finishing, renovations and building cleaning across the UAE.',
  },
  {
    id: 'other',
    title: 'Other Business Requirements',
    description:
      'General partnerships, multi-entity enquiries or custom commercial requests.',
  },
] as const;

export type RequirementTypeId = (typeof REQUIREMENT_TYPES)[number]['id'];

export const MINERAL_ENTITY_CHOICES = [
  { id: 'global-resources', label: 'Terra Axis Global Resources (UAE)' },
  { id: 'gulf-minerals', label: 'Gulf Minerals (Oman)' },
  { id: 'recommend', label: 'Recommend the Appropriate Entity' },
] as const;

export const GRADE_OPTIONS = [
  'Customer-Specified Grade',
  'Standard Requirement',
  'Not Sure',
  'Other',
] as const;

export const QUANTITY_UNITS = [
  'Metric Tonnes',
  'Kilograms',
  'Containers',
  'Bags',
  'Other',
] as const;

export const ALL_PACKAGING_OPTIONS = [
  'Bulk',
  'Jumbo Bags',
  'Standard Bags',
  'Drums',
  'Containers',
  'Other',
] as const;

export const PACKAGING_BY_PRODUCT: Record<string, string[]> = {
  sulphur: ['Bulk', 'Jumbo Bags', 'Standard Bags', 'Containers', 'Other'],
  'chrome-ore': ['Bulk', 'Jumbo Bags', 'Containers', 'Other'],
  'manganese-ore': ['Bulk', 'Jumbo Bags', 'Containers', 'Other'],
  'iron-ore': ['Bulk', 'Jumbo Bags', 'Containers', 'Other'],
  bitumen: ['Bulk', 'Drums', 'Containers', 'Other'],
  urea: ['Bulk', 'Jumbo Bags', 'Standard Bags', 'Containers', 'Other'],
  'other-minerals': ['Bulk', 'Jumbo Bags', 'Standard Bags', 'Drums', 'Containers', 'Other'],
};

export const PURCHASE_FREQUENCIES = [
  'One-Time',
  'Weekly',
  'Monthly',
  'Quarterly',
  'Annual Contract',
] as const;

export const DELIVERY_TIMELINES = [
  'ASAP',
  '15 Days',
  '30 Days',
  '60 Days',
  'Flexible',
  'Select Date',
] as const;

export const CERTIFICATE_PREFERENCES = [
  'Required',
  'Not Required',
  'To Be Discussed',
] as const;

export const FREIGHT_MODES = [
  'Road',
  'Air',
  'Sea',
  'Supplier Recommendation',
  'Other',
] as const;

export const INCOTERMS_ALL = [
  'EXW',
  'FCA',
  'FOB',
  'CFR',
  'CIF',
  'CPT',
  'CIP',
  'DAP',
  'DDP',
  'To Be Discussed',
] as const;

export const CHINA_CATEGORIES = [
  'Industrial Machinery',
  'Construction Materials',
  'Electrical Equipment',
  'Electronics',
  'Mechanical Components',
  'Furniture and Interiors',
  'Hardware and Tools',
  'Packaging Materials',
  'Consumer Products',
  'Automotive Components',
  'Custom-Manufactured Products',
  'Other',
] as const;

export const CHINA_UNITS = [
  'Pieces',
  'Sets',
  'Cartons',
  'Pallets',
  'Containers',
  'Metric Tonnes',
  'Kilograms',
  'Other',
] as const;

export const BUDGET_CURRENCIES = ['AED', 'USD', 'CNY', 'OMR', 'EUR', 'Other'] as const;

export const YES_NO_UNSURE = ['Yes', 'No', 'Not Sure'] as const;
export const YES_NO_DISCUSS = ['Yes', 'No', 'To Be Discussed'] as const;

export const PROPERTY_TYPES = [
  'Apartment',
  'Villa',
  'Office',
  'Commercial Building',
  'Retail Shop',
  'Warehouse',
  'Factory',
  'Hotel',
  'Restaurant',
  'Residential Building',
  'Other',
] as const;

export const UAE_EMIRATES = [
  'Dubai',
  'Abu Dhabi',
  'Sharjah',
  'Ajman',
  'Ras Al Khaimah',
  'Fujairah',
  'Umm Al Quwain',
  'Other',
] as const;

export const WORK_TYPES = [
  'New Installation',
  'Repair',
  'Replacement',
  'Preventive Maintenance',
  'Renovation',
  'Inspection',
  'Annual Maintenance Enquiry',
  'Other',
] as const;

export const MATERIAL_SUPPLY_OPTIONS = [
  'Customer',
  'Service Provider',
  'To Be Discussed',
] as const;

export const URGENCY_OPTIONS = [
  'Urgent',
  'Within 24 Hours',
  'Within 3 Days',
  'Within 7 Days',
  'Within 30 Days',
  'Flexible',
] as const;

export const TIME_SLOTS = [
  'Morning (08:00–12:00)',
  'Afternoon (12:00–16:00)',
  'Late Afternoon (16:00–19:00)',
  'Flexible',
] as const;

export const OTHER_ENQUIRY_CATEGORIES = [
  'Business Partnership',
  'Supplier Collaboration',
  'Multi-Entity Enquiry',
  'Commercial Representation',
  'Other',
] as const;

export const CONTACT_ENQUIRY_TYPES = [
  'General Enquiry',
  'Mineral and Commodity Trading',
  'Technical Services',
  'Sourcing on Demand',
  'Business Partnership',
  'Supplier Registration Enquiry',
  'Existing Order Enquiry',
  'Feedback',
  'Other',
] as const;

export const CONTACT_METHODS = ['Email', 'Telephone', 'WhatsApp'] as const;

export const PREFERRED_ENTITIES_ALL = [
  { id: 'global-resources', label: 'Terra Axis Global Resources (UAE)' },
  { id: 'gulf-minerals', label: 'Gulf Minerals (Oman)' },
  { id: 'technical-services', label: 'Terra Axis Technical Services (UAE)' },
  { id: 'group', label: 'Terra Axis Group (General)' },
] as const;

export const FREIGHT_SELECTION_FACTORS = [
  'Product classification',
  'Quantity',
  'Destination',
  'Distance',
  'Delivery timeline',
  'Customer preference',
  'Transport requirements',
] as const;

export const UPLOAD_LIMITS = {
  maxFileSizeBytes: 10 * 1024 * 1024, // 10 MB per file
  maxFiles: 5,
  maxTotalBytes: 25 * 1024 * 1024, // 25 MB total
  allowedExtensions: ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.doc', '.docx', '.xls', '.xlsx'],
  allowedMimeTypes: [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ],
} as const;
