import {
  CalculatorState,
  ComplexityLevel,
  OrderQuoteResult,
  PackedPosition,
  SheetLayoutResult,
  SizeTier,
  StickerShape,
  StickerUnitCalculation,
} from '../types/calculator';
import { CURRENCIES } from '../data/defaults';

export function formatMoney(amount: number, currencyCode: string): string {
  const currency = CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: currency.decimals,
    maximumFractionDigits: currency.decimals,
  }).format(safe);
  return `${currency.symbol}${formatted}`;
}

export function getSizeTier(widthCm: number, heightCm: number): SizeTier {
  const maxDim = Math.max(widthCm, heightCm);
  if (maxDim <= 3.5) return 'small';
  if (maxDim <= 6.5) return 'medium';
  return 'large';
}

export function getTierLabel(tier: SizeTier): string {
  switch (tier) {
    case 'small':
      return 'Chicos (hasta 3 cm)';
    case 'medium':
      return 'Medianos (4 a 6 cm)';
    case 'large':
      return 'Grandes (7 cm o más)';
  }
}

export function getComplexityLabel(complexity: ComplexityLevel): string {
  switch (complexity) {
    case 'simple':
      return 'Simple';
    case 'medium':
      return 'Medio';
    case 'detailed':
      return 'Con detalle';
  }
}

function packGrid(
  areaW: number,
  areaH: number,
  itemW: number,
  itemH: number,
  gap: number
): PackedPosition[] {
  if (itemW <= 0 || itemH <= 0 || areaW < itemW || areaH < itemH) return [];
  const stepX = itemW + gap;
  const stepY = itemH + gap;
  const cols = Math.floor((areaW + gap + 1e-6) / stepX);
  const rows = Math.floor((areaH + gap + 1e-6) / stepY);
  const positions: PackedPosition[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      positions.push({
        x: c * stepX,
        y: r * stepY,
        w: itemW,
        h: itemH,
      });
    }
  }
  return positions;
}

function packHexCircles(areaW: number, areaH: number, diameter: number, gap: number): PackedPosition[] {
  if (diameter <= 0 || areaW < diameter || areaH < diameter) return [];
  const positions: PackedPosition[] = [];
  const pitch = diameter + gap;
  const rowHeight = pitch * (Math.sqrt(3) / 2);

  let row = 0;
  while (true) {
    const y = row * rowHeight;
    if (y + diameter > areaH + 1e-6) break;
    const offset = row % 2 === 1 ? pitch / 2 : 0;
    let col = 0;
    while (true) {
      const x = offset + col * pitch;
      if (x + diameter > areaW + 1e-6) break;
      positions.push({ x, y, w: diameter, h: diameter });
      col++;
    }
    row++;
  }
  return positions;
}

export function calculateSheetLayout(
  areaWidthCm: number,
  areaHeightCm: number,
  stickerWidthCm: number,
  stickerHeightCm: number,
  gapCm: number,
  shape: StickerShape,
  manualOverride?: number | null
): SheetLayoutResult {
  const safeGap = Math.max(0, gapCm);
  const safeAreaW = Math.max(1, areaWidthCm);
  const safeAreaH = Math.max(1, areaHeightCm);
  const safeW = Math.max(0.5, stickerWidthCm);
  const safeH = Math.max(0.5, stickerHeightCm);

  const normalGrid = packGrid(safeAreaW, safeAreaH, safeW, safeH, safeGap);
  const rotatedGrid = packGrid(safeAreaW, safeAreaH, safeH, safeW, safeGap);

  let bestPositions = normalGrid;
  let orientation: 'normal' | 'rotated' | 'hex' = 'normal';

  if (rotatedGrid.length > bestPositions.length) {
    bestPositions = rotatedGrid;
    orientation = 'rotated';
  }

  if (shape === 'round' && Math.abs(safeW - safeH) < 0.05) {
    const d = Math.max(safeW, safeH);
    const hexH = packHexCircles(safeAreaW, safeAreaH, d, safeGap);
    if (hexH.length > bestPositions.length) {
      bestPositions = hexH;
      orientation = 'hex';
    }
    const hexV = packHexCircles(safeAreaH, safeAreaW, d, safeGap).map((p) => ({
      x: p.y,
      y: p.x,
      w: p.h,
      h: p.w,
    }));
    if (hexV.length > bestPositions.length) {
      bestPositions = hexV;
      orientation = 'hex';
    }
  }

  const computedCount = Math.max(1, bestPositions.length);
  const perSheet =
    manualOverride && manualOverride >= 1 ? Math.round(manualOverride) : computedCount;

  const usedWidthCm = bestPositions.reduce((max, p) => Math.max(max, p.x + p.w), 0);
  const usedHeightCm = bestPositions.reduce((max, p) => Math.max(max, p.y + p.h), 0);

  return {
    perSheet,
    positions: bestPositions,
    orientation,
    usedWidthCm,
    usedHeightCm,
  };
}

export function getMaterialItemCostPerSheet(
  pricingMode: 'package' | 'perSheet',
  packageCost: number,
  packageYieldSheets: number,
  directCostPerSheet: number
): number {
  if (pricingMode === 'perSheet') {
    return Math.max(0, directCostPerSheet);
  }
  if (packageYieldSheets <= 0) return 0;
  return Math.max(0, packageCost) / packageYieldSheets;
}

export function calculateTotalMaterialsPerSheet(state: CalculatorState): number {
  const activeMaterials = state.materials
    .filter((m) => m.enabled)
    .reduce(
      (sum, m) =>
        sum +
        getMaterialItemCostPerSheet(
          m.pricingMode,
          m.packageCost,
          m.packageYieldSheets,
          m.directCostPerSheet
        ),
      0
    );
  return activeMaterials + Math.max(0, state.packagingCostPerSheet);
}

export function calculateMonthlyFixedTotal(state: CalculatorState): number {
  return state.fixedCosts.reduce(
    (sum, item) => sum + Math.max(0, item.monthlyAmount) * (Math.max(0, item.businessPercent) / 100),
    0
  );
}

export function calculateCostPerMinute(state: CalculatorState): number {
  const monthlyFixed = calculateMonthlyFixedTotal(state);
  const monthlyMinutes = Math.max(1, state.workingHoursPerMonth) * 60;
  return monthlyFixed / monthlyMinutes;
}

export function calculateToolsCostPerSheet(state: CalculatorState): number {
  const totalTools = state.tools.reduce((sum, t) => sum + Math.max(0, t.purchaseCost), 0);
  const months = Math.max(1, state.toolsUsefulLifeMonths);
  const sheetsPerMonth = Math.max(1, state.estimatedSheetsPerMonth);
  return totalTools / (months * sheetsPerMonth);
}

/**
 * Estimates minutes per sheet based on sticker count per sheet using linear regression
 * or interpolation over the user's calibration samples.
 */
export function estimateMinutesPerSheet(
  state: CalculatorState,
  stickersPerSheet: number,
  complexity: ComplexityLevel
): number {
  const samples = [...state.timeSamples]
    .filter((s) => s.stickersPerSheet > 0 && s.minutesPerSheet > 0)
    .sort((a, b) => a.stickersPerSheet - b.stickersPerSheet);

  let baseMinutes = 12;

  if (samples.length === 1) {
    baseMinutes = samples[0].minutesPerSheet;
  } else if (samples.length >= 2) {
    // Simple least-squares linear fit: minutes = a + b * stickersPerSheet
    const n = samples.length;
    const sumX = samples.reduce((s, p) => s + p.stickersPerSheet, 0);
    const sumY = samples.reduce((s, p) => s + p.minutesPerSheet, 0);
    const sumXY = samples.reduce((s, p) => s + p.stickersPerSheet * p.minutesPerSheet, 0);
    const sumXX = samples.reduce((s, p) => s + p.stickersPerSheet * p.stickersPerSheet, 0);
    const denom = n * sumXX - sumX * sumX;

    if (Math.abs(denom) > 1e-6) {
      const slope = (n * sumXY - sumX * sumY) / denom;
      const intercept = (sumY - slope * sumX) / n;
      const predicted = intercept + slope * stickersPerSheet;
      baseMinutes = Math.max(3, predicted);
    } else {
      baseMinutes = sumY / n;
    }
  }

  const multiplier = state.complexityMultipliers[complexity] || 1;
  return baseMinutes * multiplier;
}

export function getAppliedMarginPercent(
  state: CalculatorState,
  tier: SizeTier,
  complexity: ComplexityLevel
): number {
  const base = state.marginConfig.useTierMargins
    ? state.marginConfig.tierMargins[tier]
    : state.marginConfig.globalPercent;
  const bonus = state.marginConfig.complexityBonuses[complexity] || 0;
  return Math.max(0, base + bonus);
}

export function calculateStickerUnit(
  state: CalculatorState,
  widthCm: number,
  heightCm: number,
  complexity: ComplexityLevel,
  manualOverride?: number | null
): StickerUnitCalculation {
  const layout = calculateSheetLayout(
    state.sheetConfig.areaWidthCm,
    state.sheetConfig.areaHeightCm,
    widthCm,
    heightCm,
    state.sheetConfig.gapCm,
    state.sheetConfig.shape,
    manualOverride !== undefined ? manualOverride : state.sheetConfig.manualPerSheetOverride
  );

  const perSheet = Math.max(1, layout.perSheet);
  const tier = getSizeTier(widthCm, heightCm);

  const materialCostPerSheet = calculateTotalMaterialsPerSheet(state);
  const minutesPerSheet = estimateMinutesPerSheet(state, perSheet, complexity);
  const costPerMinute = calculateCostPerMinute(state);
  const fixedCostPerSheet = minutesPerSheet * costPerMinute;
  const toolsCostPerSheet = calculateToolsCostPerSheet(state);

  const realCostPerSheet = materialCostPerSheet + fixedCostPerSheet + toolsCostPerSheet;

  const protectionPercentTotal = state.protectionPercents.reduce(
    (sum, p) => sum + Math.max(0, p.percent),
    0
  );
  const protectionCostPerSheet = realCostPerSheet * (protectionPercentTotal / 100);
  const baseWithProtectionPerSheet = realCostPerSheet + protectionCostPerSheet;

  const appliedMarginPercent = getAppliedMarginPercent(state, tier, complexity);
  const marginMode = state.marginConfig.mode;

  let sellingPricePerSheet = baseWithProtectionPerSheet;
  if (marginMode === 'margin') {
    const safeMargin = Math.min(95, Math.max(0, appliedMarginPercent)) / 100;
    sellingPricePerSheet = baseWithProtectionPerSheet / (1 - safeMargin);
  } else {
    const safeMarkup = Math.max(0, appliedMarginPercent) / 100;
    sellingPricePerSheet = baseWithProtectionPerSheet * (1 + safeMarkup);
  }

  const profitPerSheet = sellingPricePerSheet - baseWithProtectionPerSheet;

  const creationCostPerSticker = realCostPerSheet / perSheet;
  const sellingPricePerSticker = sellingPricePerSheet / perSheet;
  const netProfitPerSticker = sellingPricePerSticker - creationCostPerSticker - protectionCostPerSheet / perSheet;

  return {
    widthCm,
    heightCm,
    tier,
    complexity,
    perSheet,
    layout,
    minutesPerSheet,
    materialCostPerSheet,
    fixedCostPerSheet,
    toolsCostPerSheet,
    realCostPerSheet,
    protectionPercentTotal,
    protectionCostPerSheet,
    baseWithProtectionPerSheet,
    appliedMarginPercent,
    marginMode,
    profitPerSheet,
    sellingPricePerSheet,
    creationCostPerSticker,
    sellingPricePerSticker,
    netProfitPerSticker,
  };
}

export function calculateOrderQuote(state: CalculatorState): OrderQuoteResult {
  const { quantity, widthCm, heightCm, complexity } = state.quote;
  const safeQty = Math.max(1, Math.round(quantity));
  const unitCalc = calculateStickerUnit(state, widthCm, heightCm, complexity);

  const sheetsNeeded = Math.ceil(safeQty / unitCalc.perSheet);
  const totalCapacity = sheetsNeeded * unitCalc.perSheet;
  const spareSpotsOnLastSheet = totalCapacity - safeQty;

  const totalMinutes = sheetsNeeded * unitCalc.minutesPerSheet;
  const totalCreationCost = sheetsNeeded * unitCalc.realCostPerSheet;
  const totalProtectionReserve = sheetsNeeded * unitCalc.protectionCostPerSheet;
  const totalSellingPrice = safeQty * unitCalc.sellingPricePerSticker;
  const totalNetProfit = totalSellingPrice - totalCreationCost - totalProtectionReserve;
  const effectivePricePerSticker = totalSellingPrice / safeQty;

  return {
    unitCalc,
    quantity: safeQty,
    sheetsNeeded,
    totalCapacity,
    spareSpotsOnLastSheet,
    totalMinutes,
    totalCreationCost,
    totalProtectionReserve,
    totalSellingPrice,
    totalNetProfit,
    effectivePricePerSticker,
  };
}
