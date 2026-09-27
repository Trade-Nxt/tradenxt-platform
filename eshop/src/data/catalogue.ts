import type { Product } from '../types'

// Sample catalogue data with hierarchical categories.
// Format: "Parent > Child > Grandchild"

export const CATEGORIES = [
  'All',
  'Housekeeping Supplies',
  'Housekeeping Supplies > Cleaning Chemicals',
  'Housekeeping Supplies > Cleaning Chemicals > Air Fresheners',
  'Housekeeping Supplies > Cleaning Chemicals > Surface Cleaners',
  'Housekeeping Supplies > Mops & Dust Control',
  'Housekeeping Supplies > Dispensers & Containers',
  'Safety & PPE',
  'Safety & PPE > Hand Protection',
  'Safety & PPE > Eye Protection',
  'Safety & PPE > Head Protection',
  'Fasteners',
  'Fasteners > Bolts & Screws',
  'Fasteners > Nuts & Washers',
  'Power Tools',
  'Power Tools > Drills',
  'Power Tools > Grinders',
  'Electrical',
  'Electrical > Cables',
  'Electrical > Switches',
] as const

// Generate products with hierarchical categories for testing performance
function generateProducts(): Product[] {
  const baseProducts: Product[] = [
    // Housekeeping - Cleaning Chemicals - Air Fresheners
    {
      itemCode: 'HK-AF-001',
      name: 'Air Freshener Spray 300ml — Lavender',
      brand: 'FreshAir',
      category: 'Housekeeping Supplies > Cleaning Chemicals > Air Fresheners',
      shortDescription: 'Long-lasting lavender fragrance air freshener spray.',
      uom: 'pc',
      moq: 12,
      step: 6,
      leadTimeDays: 2,
      stock: 'in_stock',
      specs: [
        { label: 'Volume', value: '300 ml' },
        { label: 'Fragrance', value: 'Lavender' },
      ],
      accent: '#9b59b6',
    },
    {
      itemCode: 'HK-AF-002',
      name: 'Air Freshener Spray 300ml — Ocean Breeze',
      brand: 'FreshAir',
      category: 'Housekeeping Supplies > Cleaning Chemicals > Air Fresheners',
      shortDescription: 'Refreshing ocean breeze scented air freshener.',
      uom: 'pc',
      moq: 12,
      step: 6,
      leadTimeDays: 2,
      stock: 'in_stock',
      specs: [
        { label: 'Volume', value: '300 ml' },
        { label: 'Fragrance', value: 'Ocean Breeze' },
      ],
      accent: '#3498db',
    },
    // Housekeeping - Cleaning Chemicals - Surface Cleaners
    {
      itemCode: 'HK-SC-001',
      name: 'Multi-Surface Cleaner 5L',
      brand: 'CleanPro',
      category: 'Housekeeping Supplies > Cleaning Chemicals > Surface Cleaners',
      shortDescription: 'All-purpose surface cleaner for floors and counters.',
      uom: 'can',
      moq: 4,
      step: 2,
      leadTimeDays: 3,
      stock: 'in_stock',
      specs: [
        { label: 'Volume', value: '5 L' },
        { label: 'pH', value: 'Neutral' },
      ],
      accent: '#27ae60',
    },
    {
      itemCode: 'HK-SC-002',
      name: 'Glass Cleaner Spray 500ml',
      brand: 'CleanPro',
      category: 'Housekeeping Supplies > Cleaning Chemicals > Surface Cleaners',
      shortDescription: 'Streak-free glass and mirror cleaner.',
      uom: 'pc',
      moq: 12,
      step: 6,
      leadTimeDays: 2,
      stock: 'in_stock',
      specs: [
        { label: 'Volume', value: '500 ml' },
        { label: 'Type', value: 'Spray' },
      ],
      accent: '#2980b9',
    },
    // Housekeeping - Mops & Dust Control
    {
      itemCode: 'HK-MOP-001',
      name: 'Microfiber Flat Mop System',
      brand: 'MopMaster',
      category: 'Housekeeping Supplies > Mops & Dust Control',
      shortDescription: 'Professional flat mop with aluminum handle.',
      uom: 'set',
      moq: 2,
      step: 1,
      leadTimeDays: 4,
      stock: 'in_stock',
      specs: [
        { label: 'Width', value: '40 cm' },
        { label: 'Handle', value: 'Aluminum' },
      ],
      accent: '#e74c3c',
    },
    {
      itemCode: 'HK-MOP-002',
      name: 'Dust Control Mop Refill',
      brand: 'MopMaster',
      category: 'Housekeeping Supplies > Mops & Dust Control',
      shortDescription: 'Replacement microfiber pad for flat mop.',
      uom: 'pc',
      moq: 10,
      step: 5,
      leadTimeDays: 2,
      stock: 'low_stock',
      specs: [
        { label: 'Width', value: '40 cm' },
        { label: 'Material', value: 'Microfiber' },
      ],
      accent: '#e67e22',
    },
    // Safety - Hand Protection
    {
      itemCode: 'SAF-HP-001',
      name: 'Cut-Resistant Gloves Level 5',
      brand: 'SafeHands',
      category: 'Safety & PPE > Hand Protection',
      shortDescription: 'HPPE liner with PU palm coating, EN388 cut level 5.',
      uom: 'pair',
      moq: 12,
      step: 6,
      leadTimeDays: 2,
      stock: 'in_stock',
      specs: [
        { label: 'Standard', value: 'EN388' },
        { label: 'Cut level', value: '5' },
      ],
      accent: '#3b6fc6',
    },
    {
      itemCode: 'SAF-HP-002',
      name: 'Nitrile Disposable Gloves Box/100',
      brand: 'SafeHands',
      category: 'Safety & PPE > Hand Protection',
      shortDescription: 'Powder-free nitrile examination gloves.',
      uom: 'box',
      moq: 5,
      step: 1,
      leadTimeDays: 2,
      stock: 'in_stock',
      specs: [
        { label: 'Qty/box', value: '100' },
        { label: 'Material', value: 'Nitrile' },
      ],
      accent: '#1abc9c',
    },
    // Safety - Eye Protection
    {
      itemCode: 'SAF-EP-001',
      name: 'Safety Goggles Anti-Fog',
      brand: 'VisionGuard',
      category: 'Safety & PPE > Eye Protection',
      shortDescription: 'Indirect vent polycarbonate safety goggles.',
      uom: 'pc',
      moq: 6,
      step: 3,
      leadTimeDays: 3,
      stock: 'in_stock',
      specs: [
        { label: 'Lens', value: 'Polycarbonate' },
        { label: 'Standard', value: 'EN166' },
      ],
      accent: '#f39c12',
    },
    // Safety - Head Protection
    {
      itemCode: 'SAF-HEAD-001',
      name: 'Hard Hat with Ratchet Suspension',
      brand: 'HeadFirst',
      category: 'Safety & PPE > Head Protection',
      shortDescription: 'HDPE shell with 6-point ratchet suspension.',
      uom: 'pc',
      moq: 10,
      step: 5,
      leadTimeDays: 4,
      stock: 'in_stock',
      specs: [
        { label: 'Standard', value: 'IS 2925' },
        { label: 'Shell', value: 'HDPE' },
      ],
      accent: '#f1c40f',
    },
    // Fasteners - Bolts & Screws
    {
      itemCode: 'FST-BS-001',
      name: 'Hex Bolt M8 × 50mm Grade 8.8',
      brand: 'FastenPro',
      category: 'Fasteners > Bolts & Screws',
      shortDescription: 'Zinc-plated high-tensile hex head bolt, DIN 933.',
      uom: 'box',
      moq: 2,
      step: 1,
      leadTimeDays: 3,
      stock: 'in_stock',
      specs: [
        { label: 'Grade', value: '8.8' },
        { label: 'Thread', value: 'M8 × 1.25' },
      ],
      accent: '#c65d3b',
    },
    {
      itemCode: 'FST-BS-002',
      name: 'Self-Drilling Screw 4.8 × 25mm',
      brand: 'FastenPro',
      category: 'Fasteners > Bolts & Screws',
      shortDescription: 'Zinc-plated self-drilling screw for sheet metal.',
      uom: 'box',
      moq: 5,
      step: 1,
      leadTimeDays: 2,
      stock: 'in_stock',
      specs: [
        { label: 'Size', value: '4.8 × 25mm' },
        { label: 'Head', value: 'Hex washer' },
      ],
      accent: '#95a5a6',
    },
    // Fasteners - Nuts & Washers
    {
      itemCode: 'FST-NW-001',
      name: 'Hex Nut M8 Grade 8',
      brand: 'FastenPro',
      category: 'Fasteners > Nuts & Washers',
      shortDescription: 'Zinc-plated hex nut DIN 934.',
      uom: 'box',
      moq: 5,
      step: 1,
      leadTimeDays: 2,
      stock: 'in_stock',
      specs: [
        { label: 'Size', value: 'M8' },
        { label: 'Grade', value: '8' },
      ],
      accent: '#7f8c8d',
    },
    // Power Tools - Drills
    {
      itemCode: 'PWR-DRL-001',
      name: 'Brushless Cordless Drill 18V',
      brand: 'VoltEdge',
      category: 'Power Tools > Drills',
      shortDescription: '2-speed brushless driver drill, 13mm keyless chuck.',
      uom: 'pc',
      moq: 1,
      step: 1,
      leadTimeDays: 5,
      stock: 'in_stock',
      specs: [
        { label: 'Voltage', value: '18V' },
        { label: 'Chuck', value: '13 mm' },
      ],
      accent: '#2f7d6b',
    },
    {
      itemCode: 'PWR-DRL-002',
      name: 'Hammer Drill 13mm 750W',
      brand: 'VoltEdge',
      category: 'Power Tools > Drills',
      shortDescription: 'Variable speed hammer drill with reverse.',
      uom: 'pc',
      moq: 1,
      step: 1,
      leadTimeDays: 4,
      stock: 'in_stock',
      specs: [
        { label: 'Power', value: '750W' },
        { label: 'Chuck', value: '13 mm' },
      ],
      accent: '#16a085',
    },
    // Power Tools - Grinders
    {
      itemCode: 'PWR-GRN-001',
      name: 'Angle Grinder 4" 850W',
      brand: 'VoltEdge',
      category: 'Power Tools > Grinders',
      shortDescription: 'Compact angle grinder with side handle.',
      uom: 'pc',
      moq: 1,
      step: 1,
      leadTimeDays: 3,
      stock: 'in_stock',
      specs: [
        { label: 'Power', value: '850W' },
        { label: 'Disc', value: '4" (100mm)' },
      ],
      accent: '#d35400',
    },
    // Electrical - Cables
    {
      itemCode: 'ELE-CBL-001',
      name: 'Flexible Cable 2.5mm² Black',
      brand: 'ConduX',
      category: 'Electrical > Cables',
      shortDescription: 'Single-core PVC insulated flexible copper cable.',
      uom: 'm',
      moq: 50,
      step: 10,
      leadTimeDays: 4,
      stock: 'low_stock',
      specs: [
        { label: 'Cross-section', value: '2.5 mm²' },
        { label: 'Rating', value: '450/750V' },
      ],
      accent: '#5b4bb0',
    },
    {
      itemCode: 'ELE-CBL-002',
      name: 'Flexible Cable 4mm² Red',
      brand: 'ConduX',
      category: 'Electrical > Cables',
      shortDescription: 'Single-core PVC insulated flexible copper cable.',
      uom: 'm',
      moq: 50,
      step: 10,
      leadTimeDays: 4,
      stock: 'in_stock',
      specs: [
        { label: 'Cross-section', value: '4 mm²' },
        { label: 'Rating', value: '450/750V' },
      ],
      accent: '#c0392b',
    },
    // Electrical - Switches
    {
      itemCode: 'ELE-SW-001',
      name: 'MCB Single Pole 16A',
      brand: 'SwitchSafe',
      category: 'Electrical > Switches',
      shortDescription: 'Miniature circuit breaker C-curve.',
      uom: 'pc',
      moq: 10,
      step: 5,
      leadTimeDays: 3,
      stock: 'in_stock',
      specs: [
        { label: 'Rating', value: '16A' },
        { label: 'Curve', value: 'C' },
      ],
      accent: '#34495e',
    },
  ]

  // Duplicate products to create 200+ items for performance testing
  const products: Product[] = []
  const variations = ['Standard', 'Premium', 'Economy', 'Pro', 'Ultra', 'Basic', 'Advanced', 'Heavy Duty', 'Light Duty', 'Industrial']
  
  for (let i = 0; i < 10; i++) {
    for (const base of baseProducts) {
      const variant = variations[i]
      products.push({
        ...base,
        itemCode: `${base.itemCode}-V${i + 1}`,
        name: `${base.name} — ${variant}`,
        stock: i % 3 === 0 ? 'low_stock' : i % 5 === 0 ? 'made_to_order' : 'in_stock',
      })
    }
  }

  return products
}

export const PRODUCTS: Product[] = generateProducts()
