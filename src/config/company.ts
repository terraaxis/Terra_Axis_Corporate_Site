/**
 * Terra Axis Group — Master Company Configuration (Public Frontend Data)
 * Note: The internal enquiry recipient email is configured server-side ONLY
 * via ENQUIRY_RECIPIENT and must never appear in frontend code or bundles.
 */

export const LOGO_PATHS = {
  light: '/logo/terra-axis-light.jpeg',
  fallback: '/assets/aistudio/WhatsApp_Image_2026-12-13_at_5.56.21_PM_9de332d7.jpeg',
} as const;

export const GENERATED_MEDIA = {
  heroTrading: '/src/assets/images/hero_trading_1797712824159.jpg',
  heroTechnical: '/src/assets/images/hero_technical_1797712824075.jpg',
  heroChina: '/src/assets/images/hero_china_1797712823671.jpg',
  heroLogistics: '/src/assets/images/hero_logistics_1797712824417.jpg',
  gulfMineralsPort: '/src/assets/images/entity_gulf_minerals_1797712825539.jpg',
  sulphurMacro: '/src/assets/images/mineral_sulphur_showcase_1797712826103.jpg',
  chromeOre: '/src/assets/images/mineral_chrome_ore_1797715136289.jpg',
  bitumen: '/src/assets/images/mineral_bitumen_1797715137405.jpg',
  urea: '/src/assets/images/mineral_urea_1797715137888.jpg',
  manganeseOre: '/src/assets/images/mineral_manganese_ore_1797715137403.jpg',
  ironOre: '/src/assets/images/mineral_iron_ore_1797715136221.jpg',
  logisticsRoad: '/src/assets/images/logistics_road_1797716717781.jpg',
  logisticsAir: '/src/assets/images/logistics_air_1797716719850.jpg',
  serviceMep: '/src/assets/images/service_mep_1797716719957.jpg',
  serviceInterior: '/src/assets/images/service_interior_1797716720255.jpg',
  serviceCleaning: '/src/assets/images/service_cleaning_1797716721421.jpg',
} as const;

export function buildGoogleMapsSearchUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

export const COMPANY = {
  name: 'Terra Axis Group',
  shortName: 'Terra Axis',
  tagline: 'Global Mineral Trading, Procurement & Technical Services',
  headquarters: 'Dubai, United Arab Emirates',
  corporateEmail: 'victory@terraaaxisgroup.com',
  phoneDisplay: '+971 58 642 5788',
  phoneHref: 'tel:+971586425788',
  whatsappBase: 'https://wa.me/971586425788',
  omanEmail: 'info@gulfminerals.net',
  marketsSummary: 'UAE, Oman, China, South Africa — Supply coverage worldwide',
  offices: {
    uae: {
      id: 'uae',
      label: 'UAE Corporate Office',
      entityName: 'Terra Axis Group',
      city: 'Dubai',
      country: 'United Arab Emirates',
      addressLines: [
        'Terra Axis Group',
        'C3-09, M-Floor, Residence 1072',
        'Al Muteena, Dubai',
        'United Arab Emirates',
      ],
      fullAddress:
        'Terra Axis Group, C3-09, M-Floor, Residence 1072, Al Muteena, Dubai, United Arab Emirates',
      email: 'victory@terraaaxisgroup.com',
      phoneDisplay: '+971 58 642 5788',
      phoneHref: 'tel:+971586425788',
      hasPhone: true,
      hasWhatsApp: true,
      mapsUrl: buildGoogleMapsSearchUrl(
        'Terra Axis Group, C3-09, M-Floor, Residence 1072, Al Muteena, Dubai, United Arab Emirates'
      ),
    },
    oman: {
      id: 'oman',
      label: 'Oman Office',
      entityName: 'Gulf Minerals International Trading LLC',
      shortName: 'Gulf Minerals',
      city: 'Sohar',
      country: 'Sultanate of Oman',
      addressLines: [
        'Gulf Minerals International Trading LLC',
        'North Al Batinah Governorate',
        'P.O. Box 80, Postal Code 327',
        'Sohar, Sultanate of Oman',
      ],
      fullAddress:
        'Gulf Minerals International Trading LLC, North Al Batinah Governorate, P.O. Box 80, Postal Code 327, Sohar, Sultanate of Oman',
      email: 'info@gulfminerals.net',
      hasPhone: false,
      hasWhatsApp: false,
      mapsUrl: buildGoogleMapsSearchUrl(
        'North Al Batinah Governorate, P.O. Box 80, Postal Code 327, Sohar, Sultanate of Oman'
      ),
    },
  },
  // Populate only when real verified corporate social profile URLs exist.
  socialLinks: [] as Array<{ label: string; url: string }>,
} as const;

export const SITE_METADATA = {
  defaultTitle:
    'Terra Axis Group | Global Mineral Trading, Procurement & Technical Services UAE',
  defaultDescription:
    'Terra Axis Group provides international mineral and commodity supply, sourcing on demand and professional technical services across the UAE and Oman.',
  shareImage: GENERATED_MEDIA.heroTrading,
} as const;
