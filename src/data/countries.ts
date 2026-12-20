export interface OperationalMarket {
  id: 'uae' | 'oman' | 'china' | 'south-africa';
  name: string;
  shortName: string;
  role: 'Corporate Office & Hub' | 'Regional Office' | 'Sourcing & Trading Market';
  hasOffice: boolean;
  officeLabel?: string;
  description: string;
  activities: string[];
  // Coordinates projected on a 1000 x 500 equirectangular SVG map
  mapX: number;
  mapY: number;
  cityLabel: string;
  disclaimer?: string;
}

export const OPERATIONAL_MARKETS: OperationalMarket[] = [
  {
    id: 'uae',
    name: 'United Arab Emirates',
    shortName: 'UAE',
    role: 'Corporate Office & Hub',
    hasOffice: true,
    officeLabel: 'Dubai Corporate Office',
    cityLabel: 'Dubai',
    description:
      'Group headquarters housing Terra Axis Global Resources and Terra Axis Technical Services, coordinating international trading, procurement and UAE technical operations.',
    activities: [
      'Group headquarters & corporate coordination',
      'Mineral trading & global procurement',
      'Sourcing on demand coordination',
      'MEP, finishing & cleaning services across the Emirates',
    ],
    mapX: 653,
    mapY: 180,
  },
  {
    id: 'oman',
    name: 'Sultanate of Oman',
    shortName: 'Oman',
    role: 'Regional Office',
    hasOffice: true,
    officeLabel: 'Sohar Trading Office',
    cityLabel: 'Sohar',
    description:
      'Home to Gulf Minerals International Trading LLC in Sohar, North Al Batinah Governorate — focused on mineral supply, commodity exports and regional customer enquiries.',
    activities: [
      'Gulf Minerals regional trading office',
      'Mineral supply & export enquiries',
      'Bulk commodity requirement assessment',
      'Regional & international buyer support',
    ],
    mapX: 660,
    mapY: 184,
  },
  {
    id: 'china',
    name: 'China',
    shortName: 'China',
    role: 'Sourcing & Trading Market',
    hasOffice: false,
    cityLabel: 'Sourcing Market',
    description:
      'Strategic sourcing and trading market supporting industrial procurement, custom-manufactured products and international supply coordination. Terra Axis Group does not maintain an office in China.',
    activities: [
      'Product sourcing & requirement-based procurement',
      'Supplier identification & coordination',
      'Custom & bulk enquiry handling',
      'Export documentation coordination',
    ],
    mapX: 815,
    mapY: 158,
    disclaimer: 'Sourcing and trading market only — no group office in China.',
  },
  {
    id: 'south-africa',
    name: 'South Africa',
    shortName: 'South Africa',
    role: 'Sourcing & Trading Market',
    hasOffice: false,
    cityLabel: 'Trading Market',
    description:
      'Key international mineral sourcing and trading market connecting industrial supply opportunities with global buyers. Terra Axis Group does not maintain an office in South Africa.',
    activities: [
      'International mineral trading market',
      'Bulk ore sourcing coordination',
      'Buyer-specific specification review',
      'International buyer support',
    ],
    mapX: 568,
    mapY: 332,
    disclaimer: 'Sourcing and trading market only — no group office in South Africa.',
  },
];

export interface CountryOption {
  name: string;
  dialCode: string;
  code: string;
}

export const COUNTRY_OPTIONS: CountryOption[] = [
  { name: 'United Arab Emirates', dialCode: '+971', code: 'AE' },
  { name: 'Oman', dialCode: '+968', code: 'OM' },
  { name: 'China', dialCode: '+86', code: 'CN' },
  { name: 'South Africa', dialCode: '+27', code: 'ZA' },
  { name: 'Saudi Arabia', dialCode: '+966', code: 'SA' },
  { name: 'Qatar', dialCode: '+974', code: 'QA' },
  { name: 'Kuwait', dialCode: '+965', code: 'KW' },
  { name: 'Bahrain', dialCode: '+973', code: 'BH' },
  { name: 'India', dialCode: '+91', code: 'IN' },
  { name: 'Pakistan', dialCode: '+92', code: 'PK' },
  { name: 'Egypt', dialCode: '+20', code: 'EG' },
  { name: 'Jordan', dialCode: '+962', code: 'JO' },
  { name: 'Turkey', dialCode: '+90', code: 'TR' },
  { name: 'United Kingdom', dialCode: '+44', code: 'GB' },
  { name: 'Germany', dialCode: '+49', code: 'DE' },
  { name: 'Netherlands', dialCode: '+31', code: 'NL' },
  { name: 'Belgium', dialCode: '+32', code: 'BE' },
  { name: 'France', dialCode: '+33', code: 'FR' },
  { name: 'Italy', dialCode: '+39', code: 'IT' },
  { name: 'Spain', dialCode: '+34', code: 'ES' },
  { name: 'Switzerland', dialCode: '+41', code: 'CH' },
  { name: 'United States', dialCode: '+1', code: 'US' },
  { name: 'Canada', dialCode: '+1', code: 'CA' },
  { name: 'Brazil', dialCode: '+55', code: 'BR' },
  { name: 'Singapore', dialCode: '+65', code: 'SG' },
  { name: 'Malaysia', dialCode: '+60', code: 'MY' },
  { name: 'Indonesia', dialCode: '+62', code: 'ID' },
  { name: 'Thailand', dialCode: '+66', code: 'TH' },
  { name: 'Vietnam', dialCode: '+84', code: 'VN' },
  { name: 'Japan', dialCode: '+81', code: 'JP' },
  { name: 'South Korea', dialCode: '+82', code: 'KR' },
  { name: 'Australia', dialCode: '+61', code: 'AU' },
  { name: 'Kenya', dialCode: '+254', code: 'KE' },
  { name: 'Nigeria', dialCode: '+234', code: 'NG' },
  { name: 'Morocco', dialCode: '+212', code: 'MA' },
  { name: 'Other', dialCode: '+', code: 'XX' },
];
