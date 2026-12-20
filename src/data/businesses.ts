import { GENERATED_MEDIA } from '../config/company';

export type BusinessId =
  | 'global-resources'
  | 'technical-services'
  | 'gulf-minerals';

export interface BusinessEntity {
  id: BusinessId;
  slug: string;
  route: string;
  name: string;
  displayName: string;
  country: string;
  city: string;
  flagLabel: string;
  officeKey: 'uae' | 'oman';
  category: string;
  oneLineDescription: string;
  shortIntro: string;
  overview: string;
  capabilities: string[];
  presentationAngle: string;
  imageSrc?: string;
  imageAlt: string;
  imageSlot: string;
  quoteQuery: string;
  whatsappContext: 'mineral' | 'technical' | 'general';
  externalUrl?: string;
}

export const BUSINESS_ENTITIES: BusinessEntity[] = [
  {
    id: 'global-resources',
    slug: 'global-resources',
    route: '/global-resources',
    name: 'Terra Axis Global Resources',
    displayName: 'Terra Axis Global Resources',
    country: 'United Arab Emirates',
    city: 'Dubai',
    flagLabel: 'UAE',
    officeKey: 'uae',
    category: 'Commodity Trading & Global Procurement',
    oneLineDescription:
      'Mineral trading, global procurement and sourcing on demand from Dubai.',
    shortIntro:
      'The group trading hub coordinating multi-market mineral supply and customer-specific sourcing on demand worldwide.',
    overview:
      'Operating from Dubai, Terra Axis Global Resources connects industrial buyers with essential minerals, bulk commodities and customised international sourcing. Working across our trading markets in the UAE, Oman, China and South Africa, we coordinate supply reviews and commercial quotations around each customer specification.',
    capabilities: [
      'International mineral and commodity trading',
      'Sourcing on demand and custom procurement',
      'Customer-specific and bulk supply coordination',
      'Direct commercial quotation and buyer support',
    ],
    presentationAngle: 'Group trading hub leading with multi-market sourcing and procurement.',
    imageSrc: GENERATED_MEDIA.heroTrading,
    imageAlt: 'International bulk mineral trading and deep-water port operations',
    imageSlot: 'images/entities/global-resources',
    quoteQuery: '?type=minerals&entity=global-resources',
    whatsappContext: 'mineral',
  },
  {
    id: 'gulf-minerals',
    slug: 'gulf-minerals',
    route: '/gulf-minerals',
    name: 'Gulf Minerals International Trading LLC',
    displayName: 'Gulf Minerals',
    country: 'Sultanate of Oman',
    city: 'Sohar',
    flagLabel: 'Oman',
    officeKey: 'oman',
    category: 'Mineral Supply & Commodity Exports',
    oneLineDescription:
      'Sohar-based mineral supply, commodity exports and procurement for regional and global buyers.',
    shortIntro:
      'Our Oman trading office in Sohar dedicated to mineral supply, bulk commodity exports and structured commercial enquiries serving regional and international industries.',
    overview:
      'Based in Sohar, North Al Batinah Governorate, Gulf Minerals International Trading LLC serves as the group’s Oman-focused trading office. We handle commodity enquiries spanning Sulphur, Chrome Ore, Bitumen, Urea, Manganese Ore, Iron Ore and custom mineral requirements for regional and international customers.',
    capabilities: [
      'Oman-based mineral and commodity supply',
      'Regional and international export enquiries',
      'Bulk and bagged supply requirement handling',
      'Customer-specific mineral procurement',
    ],
    presentationAngle: 'Sohar-based Oman trading office leading with six commodities and export enquiries.',
    imageSrc: GENERATED_MEDIA.gulfMineralsPort,
    imageAlt: 'Coastal industrial mineral export port environment in Oman',
    imageSlot: 'images/entities/gulf-minerals',
    quoteQuery: '?type=minerals&entity=gulf-minerals',
    whatsappContext: 'mineral',
    externalUrl: 'https://gulfminerals.net',
  },
  {
    id: 'technical-services',
    slug: 'technical-services',
    route: '/technical-services',
    name: 'Terra Axis Technical Services',
    displayName: 'Terra Axis Technical Services',
    country: 'United Arab Emirates',
    city: 'Dubai',
    flagLabel: 'UAE',
    officeKey: 'uae',
    category: 'MEP, Interior Finishing & Cleaning',
    oneLineDescription:
      'Practical installation, maintenance, interior finishing and building cleaning across the UAE.',
    shortIntro:
      'Specialised UAE technical services supporting residential, commercial and industrial properties with coordinated MEP, interior finishing and building cleaning works.',
    overview:
      'Terra Axis Technical Services provides dependable, scheduled installation, repair, preventive maintenance, interior finishing and cleaning across the Emirates. Every enquiry is assessed by property type, work scope and site visit requirements before formal quotation and scheduling.',
    capabilities: [
      'Mechanical, electrical and plumbing (MEP) works',
      'Interior fit-out, ceiling, partition and flooring finishes',
      'Preventive maintenance and scheduled site visits',
      'Commercial and residential building cleaning services',
    ],
    presentationAngle: 'Service-led, practical UAE operations covering property types and site visits.',
    imageSrc: GENERATED_MEDIA.heroTechnical,
    imageAlt: 'Modern commercial interior finishing and HVAC installation works in Dubai',
    imageSlot: 'images/entities/technical-services',
    quoteQuery: '?type=technical',
    whatsappContext: 'technical',
  },
];

export const BUSINESS_BY_ID: Record<BusinessId, BusinessEntity> = {
  'global-resources': BUSINESS_ENTITIES[0],
  'gulf-minerals': BUSINESS_ENTITIES[1],
  'technical-services': BUSINESS_ENTITIES[2],
};
