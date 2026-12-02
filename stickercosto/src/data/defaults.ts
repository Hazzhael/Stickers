import { CalculatorState, CurrencyOption, StickerSizeItem } from '../types/calculator';

export const CURRENCIES: CurrencyOption[] = [
  { code: 'MXN', symbol: '$', name: 'Peso mexicano', country: 'México', decimals: 2 },
  { code: 'USD', symbol: '$', name: 'Dólar estadounidense', country: 'Estados Unidos', decimals: 2 },
  { code: 'EUR', symbol: '€', name: 'Euro', country: 'Unión Europea', decimals: 2 },
  { code: 'COP', symbol: '$', name: 'Peso colombiano', country: 'Colombia', decimals: 0 },
  { code: 'ARS', symbol: '$', name: 'Peso argentino', country: 'Argentina', decimals: 2 },
  { code: 'CLP', symbol: '$', name: 'Peso chileno', country: 'Chile', decimals: 0 },
  { code: 'PEN', symbol: 'S/', name: 'Sol peruano', country: 'Perú', decimals: 2 },
  { code: 'GTQ', symbol: 'Q', name: 'Quetzal', country: 'Guatemala', decimals: 2 },
  { code: 'CRC', symbol: '₡', name: 'Colón costarricense', country: 'Costa Rica', decimals: 0 },
  { code: 'UYU', symbol: '$U', name: 'Peso uruguayo', country: 'Uruguay', decimals: 2 },
  { code: 'BOB', symbol: 'Bs', name: 'Boliviano', country: 'Bolivia', decimals: 2 },
  { code: 'PYG', symbol: '₲', name: 'Guaraní', country: 'Paraguay', decimals: 0 },
  { code: 'DOP', symbol: 'RD$', name: 'Peso dominicano', country: 'Rep. Dominicana', decimals: 2 },
  { code: 'HNL', symbol: 'L', name: 'Lempira', country: 'Honduras', decimals: 2 },
  { code: 'PAB', symbol: 'B/.', name: 'Balboa', country: 'Panamá', decimals: 2 },
  { code: 'BRL', symbol: 'R$', name: 'Real brasileño', country: 'Brasil', decimals: 2 },
  { code: 'GBP', symbol: '£', name: 'Libra esterlina', country: 'Reino Unido', decimals: 2 },
  { code: 'CAD', symbol: 'CA$', name: 'Dólar canadiense', country: 'Canadá', decimals: 2 },
];

export interface SheetPreset {
  id: string;
  name: string;
  widthCm: number;
  heightCm: number;
  description: string;
}

export const SHEET_PRESETS: SheetPreset[] = [
  {
    id: 'cricut-a4',
    name: 'Cricut - hoja A4',
    widthCm: 18.4,
    heightCm: 24.8,
    description: 'Área imprimible estándar Print Then Cut A4',
  },
  {
    id: 'cricut-letter',
    name: 'Cricut - hoja Carta',
    widthCm: 17.1,
    heightCm: 23.5,
    description: 'Área imprimible estándar Print Then Cut Carta',
  },
  {
    id: 'silhouette-letter',
    name: 'Silhouette - hoja Carta',
    widthCm: 19.2,
    heightCm: 25.4,
    description: 'Área con marcas de registro en hoja Carta',
  },
  {
    id: 'silhouette-a4',
    name: 'Silhouette - hoja A4',
    widthCm: 18.6,
    heightCm: 27.0,
    description: 'Área con marcas de registro en hoja A4',
  },
  {
    id: 'custom',
    name: 'Otro plotter / medida manual',
    widthCm: 20.0,
    heightCm: 28.0,
    description: 'Define manualmente el ancho y alto imprimible',
  },
];

export interface MaterialPreset {
  id: string;
  name: string;
  subtitle: string;
  materials: {
    vinylEnabled: boolean;
    paperEnabled: boolean;
    laminateEnabled: boolean;
  };
}

export const MATERIAL_PRESETS: MaterialPreset[] = [
  {
    id: 'photo-glossy',
    name: 'Papel fotográfico glossy',
    subtitle: 'Ideal para papelería, eventos y uso interior',
    materials: { vinylEnabled: false, paperEnabled: true, laminateEnabled: false },
  },
  {
    id: 'vinyl-laminated',
    name: 'Vinil adhesivo + laminado',
    subtitle: 'Resistente al agua y rayos UV para termos o autos',
    materials: { vinylEnabled: true, paperEnabled: false, laminateEnabled: true },
  },
  {
    id: 'vinyl-only',
    name: 'Vinil imprimible sin laminar',
    subtitle: 'Acabado directo en vinil mate o brillante',
    materials: { vinylEnabled: true, paperEnabled: false, laminateEnabled: false },
  },
];

export const DEFAULT_SIZE_CATALOG: StickerSizeItem[] = [
  { id: 's-2', label: '2 × 2 cm', widthCm: 2, heightCm: 2 },
  { id: 's-2.5', label: '2.5 × 2.5 cm', widthCm: 2.5, heightCm: 2.5 },
  { id: 's-3', label: '3 × 3 cm', widthCm: 3, heightCm: 3 },
  { id: 's-4', label: '4 × 4 cm', widthCm: 4, heightCm: 4 },
  { id: 's-5', label: '5 × 5 cm', widthCm: 5, heightCm: 5 },
  { id: 's-6', label: '6 × 6 cm', widthCm: 6, heightCm: 6 },
  { id: 's-7', label: '7 × 7 cm', widthCm: 7, heightCm: 7 },
  { id: 's-8', label: '8 × 8 cm', widthCm: 8, heightCm: 8 },
  { id: 's-10', label: '10 × 10 cm', widthCm: 10, heightCm: 10 },
  { id: 's-12', label: '12 × 12 cm', widthCm: 12, heightCm: 12 },
];

export const DEFAULT_CALCULATOR_STATE: CalculatorState = {
  currencyCode: 'MXN',
  activePresetId: 'photo-glossy',
  quote: {
    quantity: 100,
    widthCm: 5,
    heightCm: 5,
    linkSquare: true,
    complexity: 'simple',
  },
  materials: [
    {
      id: 'mat-vinyl',
      name: 'Vinil imprimible adhesivo',
      description: 'Hojas de vinil blanco, transparente u holográfico',
      enabled: false,
      pricingMode: 'package',
      packageCost: 420,
      packageYieldSheets: 50,
      directCostPerSheet: 8.4,
    },
    {
      id: 'mat-paper',
      name: 'Papel adhesivo / fotográfico',
      description: 'Papel adhesivo glossy o mate por paquete',
      enabled: true,
      pricingMode: 'package',
      packageCost: 849,
      packageYieldSheets: 250,
      directCostPerSheet: 3.4,
    },
    {
      id: 'mat-laminate',
      name: 'Laminado protector en frío',
      description: 'Película transparente, mate, holo o glitter',
      enabled: false,
      pricingMode: 'package',
      packageCost: 350,
      packageYieldSheets: 50,
      directCostPerSheet: 7.0,
    },
    {
      id: 'mat-ink',
      name: 'Tintas de impresión',
      description: 'Costo del juego completo y hojas que rinde',
      enabled: true,
      pricingMode: 'package',
      packageCost: 700,
      packageYieldSheets: 750,
      directCostPerSheet: 0.93,
    },
  ],
  packagingCostPerSheet: 0.98,
  workingHoursPerMonth: 160,
  estimatedSheetsPerMonth: 280,
  fixedCosts: [
    { id: 'fc-rent', name: 'Renta de taller / espacio', monthlyAmount: 0, businessPercent: 10 },
    { id: 'fc-power', name: 'Luz eléctrica', monthlyAmount: 1000, businessPercent: 10 },
    { id: 'fc-net', name: 'Internet', monthlyAmount: 899, businessPercent: 10 },
    { id: 'fc-canva', name: 'Canva / Software de diseño', monthlyAmount: 0, businessPercent: 100 },
    { id: 'fc-cricut', name: 'Cricut Access / Silhouette', monthlyAmount: 89, businessPercent: 100 },
    { id: 'fc-shop', name: 'Shopify / Tienda en línea', monthlyAmount: 400, businessPercent: 100 },
    { id: 'fc-salary', name: 'Tu sueldo mensual', monthlyAmount: 5000, businessPercent: 100 },
  ],
  tools: [
    { id: 'tool-printer', name: 'Impresora de inyección / láser', purchaseCost: 5850 },
    { id: 'tool-plotter', name: 'Plotter de corte', purchaseCost: 4600 },
    { id: 'tool-blades', name: 'Cuchillas y tapetes de corte', purchaseCost: 200 },
    { id: 'tool-laminator', name: 'Laminadora', purchaseCost: 0 },
  ],
  toolsUsefulLifeMonths: 36,
  timeSamples: [
    { id: 'ts-1', label: 'Hoja de prueba 1 (Chicos)', sizeCm: 2, stickersPerSheet: 94, minutesPerSheet: 21 },
    { id: 'ts-2', label: 'Hoja de prueba 2 (Medianos)', sizeCm: 5, stickersPerSheet: 18, minutesPerSheet: 12 },
    { id: 'ts-3', label: 'Hoja de prueba 3 (Grandes)', sizeCm: 8, stickersPerSheet: 8, minutesPerSheet: 9 },
  ],
  complexityMultipliers: {
    simple: 1.0,
    medium: 1.5,
    detailed: 2.2,
  },
  protectionPercents: [
    { id: 'pct-tax', name: 'Impuestos', description: 'IVA / ISR o régimen fiscal aplicable', percent: 0 },
    { id: 'pct-ads', name: 'Marketing o Ads', description: 'Publicidad pagada y promociones', percent: 0 },
    { id: 'pct-emergency', name: 'Fondo de emergencia', description: 'Colchón para imprevistos o reparaciones', percent: 5 },
    { id: 'pct-waste', name: 'Materiales de pruebas y errores', description: 'Hojas dañadas o cortes fallidos', percent: 5 },
    { id: 'pct-gateway', name: 'Comisión pasarela de pago', description: 'Mercado Pago, Stripe, PayPal, terminal', percent: 0 },
    { id: 'pct-platform', name: 'Comisión por publicación', description: 'Mercado Libre, Etsy, Amazon, etc.', percent: 0 },
  ],
  sheetConfig: {
    presetId: 'cricut-a4',
    areaWidthCm: 18.4,
    areaHeightCm: 24.8,
    gapCm: 0.15,
    shape: 'round',
    manualPerSheetOverride: null,
  },
  marginConfig: {
    mode: 'margin',
    globalPercent: 50,
    useTierMargins: false,
    tierMargins: {
      small: 55,
      medium: 50,
      large: 45,
    },
    complexityBonuses: {
      simple: 0,
      medium: 0,
      detailed: 0,
    },
  },
  sizeCatalog: DEFAULT_SIZE_CATALOG,
};
