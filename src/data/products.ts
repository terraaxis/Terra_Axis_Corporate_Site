import { GENERATED_MEDIA } from '../config/company.js';

export type ProductCategory =
  | 'Minerals'
  | 'Industrial Commodities'
  | 'Fertilisers'
  | 'Petroleum Products';

export interface CommodityProduct {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  shortApplications: string;
  applications: string[];
  overview: string;
  packagingPreferences: string[];
  iconName:
    | 'flame'
    | 'mountain'
    | 'droplet'
    | 'sprout'
    | 'layers'
    | 'hexagon'
    | 'packageSearch';
  imageSrc?: string;
  imageAlt: string;
  imageSlot: string;
  accentTone: string;
  isCustom?: boolean;
}

export const PRODUCT_FILTER_OPTIONS: Array<'All' | ProductCategory> = [
  'All',
  'Minerals',
  'Industrial Commodities',
  'Fertilisers',
  'Petroleum Products',
];

export const PRODUCTS: CommodityProduct[] = [
  {
    id: 'sulphur',
    slug: 'sulphur',
    name: 'Sulphur',
    category: 'Industrial Commodities',
    categoryLabel: 'Industrial Commodity',
    shortApplications: 'Fertilisers, chemical processing',
    applications: [
      'Fertiliser manufacturing and agricultural inputs',
      'Industrial chemical processing',
      'Sulphuric acid production',
      'Commercial manufacturing requirements',
    ],
    overview:
      'Industrial sulphur supplied for fertiliser and chemical processing requirements. Grades, packaging preferences, origin, certificates and commercial availability are provided upon enquiry and remain subject to confirmation.',
    packagingPreferences: ['Bulk', 'Jumbo Bags', 'Standard Bags', 'Containers'],
    iconName: 'flame',
    imageSrc: GENERATED_MEDIA.sulphurMacro,
    imageAlt: 'Granular industrial sulphur pellets prepared for commodity trade',
    imageSlot: 'images/products/sulphur',
    accentTone: 'bg-[#FBF6E3] text-[#7D5808]',
  },
  {
    id: 'chrome-ore',
    slug: 'chrome-ore',
    name: 'Chrome Ore',
    category: 'Minerals',
    categoryLabel: 'Mineral',
    shortApplications: 'Ferrochrome, stainless steel',
    applications: [
      'Ferrochrome smelting and alloying',
      'Stainless steel production',
      'Metallurgical processing',
      'Industrial refractory applications',
    ],
    overview:
      'Chrome ore requirements coordinated for ferrochrome, stainless steel and metallurgical buyers. Exact sizing, specifications, packaging options, origin and delivery terms are confirmed upon quotation.',
    packagingPreferences: ['Bulk', 'Jumbo Bags', 'Containers'],
    iconName: 'mountain',
    imageSrc: GENERATED_MEDIA.chromeOre,
    imageAlt: 'Raw industrial chrome ore mineral supply',
    imageSlot: 'images/products/chrome-ore',
    accentTone: 'bg-[#EAF2F2] text-[#004E54]',
  },
  {
    id: 'bitumen',
    slug: 'bitumen',
    name: 'Bitumen',
    category: 'Petroleum Products',
    categoryLabel: 'Petroleum Product',
    shortApplications: 'Roads, waterproofing, infrastructure',
    applications: [
      'Road paving and highway infrastructure',
      'Commercial waterproofing systems',
      'Roofing and construction works',
      'Industrial civil engineering projects',
    ],
    overview:
      'Petroleum bitumen coordinated for infrastructure, road construction and waterproofing applications. Applicable grades, drum or bulk packaging preferences, certificates and scheduling are subject to commercial confirmation.',
    packagingPreferences: ['Bulk', 'Drums', 'Containers'],
    iconName: 'droplet',
    imageSrc: GENERATED_MEDIA.bitumen,
    imageAlt: 'Industrial petroleum bitumen for roads and waterproofing infrastructure',
    imageSlot: 'images/products/bitumen',
    accentTone: 'bg-[#ECEFF0] text-[#28363D]',
  },
  {
    id: 'urea',
    slug: 'urea',
    name: 'Urea',
    category: 'Fertilisers',
    categoryLabel: 'Fertiliser and Chemical',
    shortApplications: 'Agriculture, industrial uses',
    applications: [
      'Agricultural fertiliser programmes',
      'Industrial chemical manufacturing',
      'Commercial blending and distribution',
      'Resin and technical applications',
    ],
    overview:
      'Urea commodity supply enquiries handled for agricultural and industrial buyers. Specific formulations, bagging or bulk preferences, documentation requirements and shipment timelines are reviewed upon enquiry.',
    packagingPreferences: ['Bulk', 'Jumbo Bags', 'Standard Bags', 'Containers'],
    iconName: 'sprout',
    imageSrc: GENERATED_MEDIA.urea,
    imageAlt: 'Industrial and agricultural urea fertiliser supply',
    imageSlot: 'images/products/urea',
    accentTone: 'bg-[#EAF3EE] text-[#174D3A]',
  },
  {
    id: 'manganese-ore',
    slug: 'manganese-ore',
    name: 'Manganese Ore',
    category: 'Minerals',
    categoryLabel: 'Mineral',
    shortApplications: 'Steel, metallurgical processing',
    applications: [
      'Steelmaking and alloy production',
      'Ferromanganese metallurgical processing',
      'Industrial mineral manufacturing',
      'Bulk commodity procurement programmes',
    ],
    overview:
      'Manganese ore coordinated for steel and metallurgical buyers seeking structured commercial supply. All sizing, grade preferences, origin details, certificates and delivery terms are available upon enquiry.',
    packagingPreferences: ['Bulk', 'Jumbo Bags', 'Containers'],
    iconName: 'layers',
    imageSrc: GENERATED_MEDIA.manganeseOre,
    imageAlt: 'Manganese ore mineral commodity for steel and metallurgical use',
    imageSlot: 'images/products/manganese-ore',
    accentTone: 'bg-[#EEF1F4] text-[#263C4D]',
  },
  {
    id: 'iron-ore',
    slug: 'iron-ore',
    name: 'Iron Ore',
    category: 'Minerals',
    categoryLabel: 'Mineral',
    shortApplications: 'Iron and steel production',
    applications: [
      'Primary iron and steel production',
      'Industrial smelting operations',
      'Foundry and heavy industry supply',
      'International bulk cargo procurement',
    ],
    overview:
      'Iron ore supply coordination tailored to iron, steel and industrial buyers. Form, specification sheets, shipment quantities, packaging and Incoterms are reviewed and confirmed against each requirement.',
    packagingPreferences: ['Bulk', 'Jumbo Bags', 'Containers'],
    iconName: 'hexagon',
    imageSrc: GENERATED_MEDIA.ironOre,
    imageAlt: 'Iron ore bulk mineral supply for steel production',
    imageSlot: 'images/products/iron-ore',
    accentTone: 'bg-[#F4ECEA] text-[#5B362A]',
  },
];

export const PRODUCT_BY_SLUG: Record<string, CommodityProduct> = Object.fromEntries(
  PRODUCTS.map((p) => [p.slug, p])
);

export const CORE_COMMODITIES = PRODUCTS.filter((p) => !p.isCustom);
