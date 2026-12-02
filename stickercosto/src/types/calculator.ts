export type ComplexityLevel = 'simple' | 'medium' | 'detailed';
export type StickerShape = 'round' | 'square';
export type MarginMode = 'margin' | 'markup';
export type SizeTier = 'small' | 'medium' | 'large';
export type AppTab = 'quote' | 'matrix' | 'costs' | 'margins';

export interface CurrencyOption {
  code: string;
  symbol: string;
  name: string;
  country: string;
  decimals: number;
}

export interface MaterialItem {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  pricingMode: 'package' | 'perSheet';
  packageCost: number;
  packageYieldSheets: number;
  directCostPerSheet: number;
}

export interface FixedCostItem {
  id: string;
  name: string;
  monthlyAmount: number;
  businessPercent: number;
}

export interface ToolItem {
  id: string;
  name: string;
  purchaseCost: number;
}

export interface ProtectionPercentItem {
  id: string;
  name: string;
  description: string;
  percent: number;
}

export interface TimeCalibrationSample {
  id: string;
  label: string;
  sizeCm: number;
  stickersPerSheet: number;
  minutesPerSheet: number;
}

export interface SheetConfig {
  presetId: string;
  areaWidthCm: number;
  areaHeightCm: number;
  gapCm: number;
  shape: StickerShape;
  manualPerSheetOverride: number | null;
}

export interface MarginConfig {
  mode: MarginMode;
  globalPercent: number;
  useTierMargins: boolean;
  tierMargins: {
    small: number; // <= 3 cm
    medium: number; // 4 - 6 cm
    large: number; // >= 7 cm
  };
  complexityBonuses: {
    simple: number; // extra % margin
    medium: number;
    detailed: number;
  };
}

export interface StickerSizeItem {
  id: string;
  label: string;
  widthCm: number;
  heightCm: number;
  isCustom?: boolean;
}

export interface CalculatorState {
  currencyCode: string;
  activePresetId: string;
  quote: {
    quantity: number;
    widthCm: number;
    heightCm: number;
    linkSquare: boolean;
    complexity: ComplexityLevel;
  };
  materials: MaterialItem[];
  packagingCostPerSheet: number;
  workingHoursPerMonth: number;
  estimatedSheetsPerMonth: number;
  fixedCosts: FixedCostItem[];
  tools: ToolItem[];
  toolsUsefulLifeMonths: number;
  timeSamples: TimeCalibrationSample[];
  complexityMultipliers: {
    simple: number;
    medium: number;
    detailed: number;
  };
  protectionPercents: ProtectionPercentItem[];
  sheetConfig: SheetConfig;
  marginConfig: MarginConfig;
  sizeCatalog: StickerSizeItem[];
}

export interface PackedPosition {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SheetLayoutResult {
  perSheet: number;
  positions: PackedPosition[];
  orientation: 'normal' | 'rotated' | 'hex';
  usedWidthCm: number;
  usedHeightCm: number;
}

export interface StickerUnitCalculation {
  widthCm: number;
  heightCm: number;
  tier: SizeTier;
  complexity: ComplexityLevel;
  perSheet: number;
  layout: SheetLayoutResult;
  minutesPerSheet: number;
  materialCostPerSheet: number;
  fixedCostPerSheet: number;
  toolsCostPerSheet: number;
  realCostPerSheet: number;
  protectionPercentTotal: number;
  protectionCostPerSheet: number;
  baseWithProtectionPerSheet: number;
  appliedMarginPercent: number;
  marginMode: MarginMode;
  profitPerSheet: number;
  sellingPricePerSheet: number;
  creationCostPerSticker: number;
  sellingPricePerSticker: number;
  netProfitPerSticker: number;
}

export interface OrderQuoteResult {
  unitCalc: StickerUnitCalculation;
  quantity: number;
  sheetsNeeded: number;
  totalCapacity: number;
  spareSpotsOnLastSheet: number;
  totalMinutes: number;
  totalCreationCost: number;
  totalProtectionReserve: number;
  totalSellingPrice: number;
  totalNetProfit: number;
  effectivePricePerSticker: number;
}
