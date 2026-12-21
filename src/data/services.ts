import { GENERATED_MEDIA } from '../config/company.js';

export type ServiceCategoryId =
  | 'mep'
  | 'interior-finishing'
  | 'cleaning-maintenance';

export const SERVICE_CATEGORY_MEDIA: Record<ServiceCategoryId, string> = {
  mep: GENERATED_MEDIA.serviceMep,
  'interior-finishing': GENERATED_MEDIA.serviceInterior,
  'cleaning-maintenance': GENERATED_MEDIA.serviceCleaning,
};

export interface TechnicalService {
  slug: string;
  name: string;
  shortName: string;
  category: ServiceCategoryId;
  categoryName: string;
  iconName: string;
  shortDescription: string;
  overview: string;
  useCases: string[];
  imageSlot: string;
  rfqQuestionGroup:
    | 'wallpaper'
    | 'plumbing'
    | 'false-ceiling'
    | 'partitions'
    | 'ac'
    | 'ventilation'
    | 'electrical'
    | 'cleaning'
    | 'flooring'
    | 'carpentry'
    | 'plastering'
    | 'electromechanical'
    | 'engraving'
    | 'general-system';
}

export interface ServiceCategory {
  id: ServiceCategoryId;
  name: string;
  shortLabel: string;
  description: string;
  imageSlot: string;
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'mep',
    name: 'Mechanical, Electrical and Plumbing',
    shortLabel: 'MEP Services',
    description:
      'Installation, repair and preventive maintenance for plumbing, air conditioning, ventilation, electrical and electromechanical systems.',
    imageSlot: 'images/services/category-mep',
  },
  {
    id: 'interior-finishing',
    name: 'Interior and Finishing',
    shortLabel: 'Interior & Finishing',
    description:
      'Coordinated wallpaper fixing, suspended ceilings, lightweight partitions, tiling, plastering, carpentry, wood flooring and ornamentation.',
    imageSlot: 'images/services/category-interior',
  },
  {
    id: 'cleaning-maintenance',
    name: 'Cleaning and Maintenance',
    shortLabel: 'Cleaning & Maintenance',
    description:
      'Scheduled and one-time building cleaning services tailored for residential, commercial, retail and industrial properties across the UAE.',
    imageSlot: 'images/services/category-cleaning',
  },
];

export const TECHNICAL_SERVICES: TechnicalService[] = [
  // MEP
  {
    slug: 'plumbing-and-sanitary-installation',
    name: 'Plumbing and Sanitary Installation',
    shortName: 'Plumbing & Sanitary',
    category: 'mep',
    categoryName: 'Mechanical, Electrical and Plumbing',
    iconName: 'droplets',
    shortDescription:
      'Installation, replacement and repair of plumbing lines, fixtures and sanitary fittings.',
    overview:
      'Structured plumbing and sanitary installation, repair and fixture replacement across apartments, villas, offices, commercial buildings and industrial premises in the UAE.',
    useCases: [
      'Bathroom and kitchen sanitary fixture installations',
      'Pipework repairs, replacements and leak investigation',
      'Commercial washroom fit-out and maintenance',
      'Water line upgrades during renovation works',
    ],
    imageSlot: 'images/services/plumbing-and-sanitary-installation',
    rfqQuestionGroup: 'plumbing',
  },
  {
    slug: 'air-conditioning-installation-and-maintenance',
    name: 'Air Conditioning Installation and Maintenance',
    shortName: 'Air Conditioning & HVAC',
    category: 'mep',
    categoryName: 'Mechanical, Electrical and Plumbing',
    iconName: 'wind',
    shortDescription:
      'Split, ducted and central AC installation, servicing and preventive maintenance.',
    overview:
      'Air conditioning installation, troubleshooting and scheduled maintenance designed for reliable cooling performance across residential, retail, office and warehouse environments.',
    useCases: [
      'New AC unit installation and commissioning',
      'Scheduled preventive HVAC servicing',
      'Fault diagnosis and component replacement',
      'Tenant fit-out cooling adjustments',
    ],
    imageSlot: 'images/services/air-conditioning-installation-and-maintenance',
    rfqQuestionGroup: 'ac',
  },
  {
    slug: 'ventilation-and-air-filtration',
    name: 'Ventilation and Air Filtration Installation and Maintenance',
    shortName: 'Ventilation & Air Filtration',
    category: 'mep',
    categoryName: 'Mechanical, Electrical and Plumbing',
    iconName: 'fan',
    shortDescription:
      'Airflow systems, exhaust installations, ducting and filtration maintenance.',
    overview:
      'Supply, installation and maintenance support for ventilation, exhaust and air filtration systems across commercial, hospitality, kitchen and industrial facilities.',
    useCases: [
      'Exhaust fan and fresh-air system installations',
      'Filter replacement and routine servicing',
      'Indoor airflow improvements for offices and retail',
      'Commercial kitchen and warehouse ventilation support',
    ],
    imageSlot: 'images/services/ventilation-and-air-filtration',
    rfqQuestionGroup: 'ventilation',
  },
  {
    slug: 'electrical-fittings-and-fixtures-repair',
    name: 'Electrical Fittings and Fixtures Repair',
    shortName: 'Electrical Fittings Repair',
    category: 'mep',
    categoryName: 'Mechanical, Electrical and Plumbing',
    iconName: 'lightbulb',
    shortDescription:
      'Safe repair and replacement of switches, sockets, lighting and interior fixtures.',
    overview:
      'Practical troubleshooting, repair and replacement of electrical fittings, luminaires, sockets, switches and ancillary fixtures for residential and commercial spaces.',
    useCases: [
      'Lighting fixture upgrades and replacements',
      'Socket, switch and accessory repairs',
      'Office and retail illumination maintenance',
      'Post-inspection rectification works',
    ],
    imageSlot: 'images/services/electrical-fittings-and-fixtures-repair',
    rfqQuestionGroup: 'electrical',
  },
  {
    slug: 'electrical-maintenance',
    name: 'Electrical Maintenance',
    shortName: 'Electrical Maintenance',
    category: 'mep',
    categoryName: 'Mechanical, Electrical and Plumbing',
    iconName: 'zap',
    shortDescription:
      'Preventive checks, fault diagnosis and ongoing electrical maintenance support.',
    overview:
      'Routine and corrective electrical maintenance supporting dependable power distribution, panel inspections and safe operations across UAE properties.',
    useCases: [
      'Scheduled preventive electrical inspections',
      'Power tripping and circuit fault resolution',
      'Annual maintenance enquiry scopes',
      'Commercial property upkeep and support',
    ],
    imageSlot: 'images/services/electrical-maintenance',
    rfqQuestionGroup: 'electrical',
  },
  {
    slug: 'electromechanical-equipment-installation-and-maintenance',
    name: 'Electromechanical Equipment Installation and Maintenance',
    shortName: 'Electromechanical Services',
    category: 'mep',
    categoryName: 'Mechanical, Electrical and Plumbing',
    iconName: 'cog',
    shortDescription:
      'Installation, alignment and upkeep of building electromechanical systems.',
    overview:
      'Installation and maintenance of pumps, motors, control panels and general electromechanical building equipment for commercial and industrial clients.',
    useCases: [
      'Booster pump and motor installation',
      'Routine electromechanical equipment servicing',
      'Replacement of worn mechanical assemblies',
      'Facility handover inspection and rectification',
    ],
    imageSlot: 'images/services/electromechanical-equipment-installation-and-maintenance',
    rfqQuestionGroup: 'electromechanical',
  },
  {
    slug: 'general-system-installation-and-maintenance',
    name: 'General System Installation and Maintenance',
    shortName: 'System Installation & Maintenance',
    category: 'mep',
    categoryName: 'Mechanical, Electrical and Plumbing',
    iconName: 'wrench',
    shortDescription:
      'Coordinated installation and technical upkeep for building support systems.',
    overview:
      'Versatile technical execution for building utility and ancillary systems that require coordinated mechanical, electrical and general maintenance capability.',
    useCases: [
      'Multi-trade site installation scopes',
      'Corrective building system repairs',
      'Scheduled property maintenance visits',
      'Commercial space readiness and handover',
    ],
    imageSlot: 'images/services/general-system-installation-and-maintenance',
    rfqQuestionGroup: 'general-system',
  },

  // Interior and Finishing
  {
    slug: 'wallpaper-fixing',
    name: 'Wallpaper Fixing',
    shortName: 'Wallpaper Fixing',
    category: 'interior-finishing',
    categoryName: 'Interior and Finishing',
    iconName: 'scrollText',
    shortDescription:
      'Precision surface preparation, alignment and neat wallpaper installation.',
    overview:
      'Clean surface preparation and neat wallpaper fixing for feature walls, residences, offices, hotels and retail interiors.',
    useCases: [
      'Residential living room and bedroom feature walls',
      'Executive office and reception finishes',
      'Hospitality corridor and suite upgrades',
      'Removal and replacement of worn wall coverings',
    ],
    imageSlot: 'images/services/wallpaper-fixing',
    rfqQuestionGroup: 'wallpaper',
  },
  {
    slug: 'false-ceiling',
    name: 'False Ceiling',
    shortName: 'False Ceiling',
    category: 'interior-finishing',
    categoryName: 'Interior and Finishing',
    iconName: 'panelTop',
    shortDescription:
      'Gypsum, grid and decorative suspended ceiling installation and modification.',
    overview:
      'Installation, modification and repair of suspended false ceilings coordinated cleanly with lighting, AC diffusers and interior finishes.',
    useCases: [
      'Gypsum board decorative ceilings for villas and offices',
      'Modular acoustic grid ceilings for commercial floors',
      'Access hatch installation and ceiling repairs',
      'Fit-out remodelling and lighting integration',
    ],
    imageSlot: 'images/services/false-ceiling',
    rfqQuestionGroup: 'false-ceiling',
  },
  {
    slug: 'lightweight-partitions',
    name: 'Lightweight Partitions',
    shortName: 'Lightweight Partitions',
    category: 'interior-finishing',
    categoryName: 'Interior and Finishing',
    iconName: 'columns3',
    shortDescription:
      'Gypsum and modular internal walls for efficient space planning and fit-outs.',
    overview:
      'Non-load-bearing lightweight partitions for dividing offices, retail units, residences and commercial spaces with tidy joints ready for finishing.',
    useCases: [
      'Meeting room and office cabin partitioning',
      'Retail back-of-house separations',
      'Apartment layout reconfiguration',
      'Temporary and permanent interior divisions',
    ],
    imageSlot: 'images/services/lightweight-partitions',
    rfqQuestionGroup: 'partitions',
  },
  {
    slug: 'floor-and-tiling',
    name: 'Floor and Tiling',
    shortName: 'Floor & Tiling',
    category: 'interior-finishing',
    categoryName: 'Interior and Finishing',
    iconName: 'grid3x3',
    shortDescription:
      'Ceramic, porcelain, stone and floor tiling with level preparation and grouting.',
    overview:
      'Floor and wall tiling works including substrate levelling, layout alignment, cutting, grouting and replacement across indoor and outdoor spaces.',
    useCases: [
      'Porcelain and ceramic residential flooring',
      'Bathroom, kitchen and pantry wall tiling',
      'Commercial lobby and retail floor upgrades',
      'Damaged tile replacement and regrouting',
    ],
    imageSlot: 'images/services/floor-and-tiling',
    rfqQuestionGroup: 'flooring',
  },
  {
    slug: 'plastering',
    name: 'Plastering',
    shortName: 'Plastering Works',
    category: 'interior-finishing',
    categoryName: 'Interior and Finishing',
    iconName: 'paintRoller',
    shortDescription:
      'Smooth internal wall plastering, patching and surface preparation works.',
    overview:
      'New plastering, skim coating, crack repair and making-good works delivering smooth, level walls ready for painting, tiling or wallpaper.',
    useCases: [
      'New masonry wall plastering',
      'Patch repairs following MEP chasing works',
      'Surface levelling prior to decorative finishes',
      'Renovation and refurbishment wall restoration',
    ],
    imageSlot: 'images/services/plastering',
    rfqQuestionGroup: 'plastering',
  },
  {
    slug: 'carpentry',
    name: 'Carpentry',
    shortName: 'Carpentry Works',
    category: 'interior-finishing',
    categoryName: 'Interior and Finishing',
    iconName: 'hammer',
    shortDescription:
      'Doors, cabinetry, shelving, trims and custom interior woodwork.',
    overview:
      'General and finishing carpentry covering doors, frames, shelving, skirting, cabinetry adjustments and bespoke woodwork for interiors.',
    useCases: [
      'Door, frame and hardware installation',
      'Custom shelving and storage cabinetry',
      'Skirting, architraves and interior trims',
      'Commercial counter and joinery repairs',
    ],
    imageSlot: 'images/services/carpentry',
    rfqQuestionGroup: 'carpentry',
  },
  {
    slug: 'wood-flooring',
    name: 'Wood Flooring',
    shortName: 'Wood Flooring',
    category: 'interior-finishing',
    categoryName: 'Interior and Finishing',
    iconName: 'layers',
    shortDescription:
      'Laminate, engineered timber and parquet floor installation and repair.',
    overview:
      'Supply coordination and installation of laminate, engineered wood and parquet flooring with clean edge transitions and skirting finishes.',
    useCases: [
      'Apartment and villa bedroom wood flooring',
      'Executive office and showroom upgrades',
      'Replacement of damaged timber planks',
      'Underlayment preparation and trim finishing',
    ],
    imageSlot: 'images/services/wood-flooring',
    rfqQuestionGroup: 'flooring',
  },
  {
    slug: 'engraving-and-ornamentation',
    name: 'Engraving and Ornamentation',
    shortName: 'Engraving & Ornamentation',
    category: 'interior-finishing',
    categoryName: 'Interior and Finishing',
    iconName: 'penTool',
    shortDescription:
      'Decorative architectural trims, motifs and fine surface ornamentation.',
    overview:
      'Decorative engraving and architectural ornamentation crafted for bespoke commercial interiors, hospitality spaces and residential finishing details.',
    useCases: [
      'Decorative wall panels and cornice details',
      'Custom architectural engraving motifs',
      'Hospitality and reception focal accents',
      'Interior restoration ornamentation',
    ],
    imageSlot: 'images/services/engraving-and-ornamentation',
    rfqQuestionGroup: 'engraving',
  },

  // Cleaning and Maintenance
  {
    slug: 'building-cleaning-services',
    name: 'Building Cleaning Services',
    shortName: 'Building Cleaning',
    category: 'cleaning-maintenance',
    categoryName: 'Cleaning and Maintenance',
    iconName: 'sparkles',
    shortDescription:
      'Thorough interior, exterior and post-handover building cleaning services.',
    overview:
      'Practical cleaning services for residential towers, villas, offices, retail spaces, warehouses and newly finished properties seeking structured upkeep.',
    useCases: [
      'Post-construction and fit-out deep cleaning',
      'Routine commercial office and lobby cleaning',
      'Pre-handover apartment and villa cleaning',
      'Scheduled industrial and warehouse upkeep',
    ],
    imageSlot: 'images/services/building-cleaning-services',
    rfqQuestionGroup: 'cleaning',
  },
];

export const SERVICE_BY_SLUG: Record<string, TechnicalService> = Object.fromEntries(
  TECHNICAL_SERVICES.map((s) => [s.slug, s])
);

export function getServicesByCategory(categoryId: ServiceCategoryId): TechnicalService[] {
  return TECHNICAL_SERVICES.filter((s) => s.category === categoryId);
}
