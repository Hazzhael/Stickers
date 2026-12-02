import React, { useState } from 'react';
import {
  AppTab,
  CalculatorState,
  ComplexityLevel,
  OrderQuoteResult,
} from '../types/calculator';
import {
  calculateOrderQuote,
  calculateStickerUnit,
  formatMoney,
  getComplexityLabel,
  getTierLabel,
} from '../utils/calculations';
import { SheetVisualizer } from './SheetVisualizer';
import { Check, Copy, Link2, Unlink2, SlidersHorizontal, AlertCircle } from 'lucide-react';

interface QuoteCalculatorProps {
  state: CalculatorState;
  onChange: (updater: (prev: CalculatorState) => CalculatorState) => void;
  onNavigateTab: (tab: AppTab) => void;
}

const COMPLEXITY_OPTIONS: {
  id: ComplexityLevel;
  title: string;
  desc: string;
  badgeColor: string;
}[] = [
  {
    id: 'simple',
    title: 'Simple',
    desc: 'Círculos, cuadrados o contornos suaves',
    badgeColor: 'text-zinc-200',
  },
  {
    id: 'medium',
    title: 'Medio',
    desc: 'Siluetas curvas con cortes moderados',
    badgeColor: 'text-purple-400',
  },
  {
    id: 'detailed',
    title: 'Con detalle',
    desc: 'Muchos picos, letras o cortes finos',
    badgeColor: 'text-red-400',
  },
];

const QUICK_QUANTITIES = [18, 50, 100, 200, 500];
const QUICK_SIZES = [3, 4, 5, 6, 8, 10];
const MARGIN_PRESETS = [30, 40, 50, 60];

export const QuoteCalculator: React.FC<QuoteCalculatorProps> = ({
  state,
  onChange,
  onNavigateTab,
}) => {
  const [copied, setCopied] = useState(false);

  const quoteResult: OrderQuoteResult = calculateOrderQuote(state);
  const { unitCalc } = quoteResult;

  const complexityPrices = {
    simple: calculateStickerUnit(
      state,
      state.quote.widthCm,
      state.quote.heightCm,
      'simple'
    ),
    medium: calculateStickerUnit(
      state,
      state.quote.widthCm,
      state.quote.heightCm,
      'medium'
    ),
    detailed: calculateStickerUnit(
      state,
      state.quote.widthCm,
      state.quote.heightCm,
      'detailed'
    ),
  };

  const currentMargin = unitCalc.appliedMarginPercent;
  const altMargin = currentMargin === 40 ? 50 : 40;
  const altState: CalculatorState = {
    ...state,
    marginConfig: {
      ...state.marginConfig,
      useTierMargins: false,
      globalPercent: altMargin,
    },
  };
  const altQuote = calculateOrderQuote(altState);

  const handleCopyQuote = () => {
    const sizeText = state.quote.linkSquare
      ? `${state.quote.widthCm} cm`
      : `${state.quote.widthCm} × ${state.quote.heightCm} cm`;
    const activeMatNames = state.materials
      .filter((m) => m.enabled && m.id !== 'mat-ink')
      .map((m) => m.name)
      .join(' + ');

    const text = [
      `Cotización de Stickers`,
      `• Cantidad: ${quoteResult.quantity} piezas`,
      `• Medida: ${sizeText} (${state.sheetConfig.shape === 'round' ? 'Redondo' : 'Cuadrado/Rectangular'})`,
      `• Corte: ${getComplexityLabel(state.quote.complexity)}`,
      activeMatNames ? `• Material: ${activeMatNames}` : null,
      `• Precio por sticker: ${formatMoney(quoteResult.effectivePricePerSticker, state.currencyCode)}`,
      `• Total del pedido: ${formatMoney(quoteResult.totalSellingPrice, state.currencyCode)}`,
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT COLUMN: Inputs & Visualizer */}
      <div className="lg:col-span-7 space-y-6">
        {/* Order Parameters Card */}
        <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-zinc-50">
                ¿Cuánto te pidieron?
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Ingresa cantidad, medida y nivel de detalle para cotizar al instante
              </p>
            </div>
            <span className="text-xs font-medium text-purple-400">
              Categoría: {getTierLabel(unitCalc.tier)}
            </span>
          </div>

          {/* Quantity & Size row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Quantity */}
            <div>
              <label
                htmlFor="quote-quantity"
                className="block text-xs font-semibold text-zinc-300 mb-1.5"
              >
                Cantidad de stickers
              </label>
              <input
                id="quote-quantity"
                type="number"
                min={1}
                max={100000}
                value={state.quote.quantity}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    quote: {
                      ...prev.quote,
                      quantity: Math.max(1, parseInt(e.target.value, 10) || 1),
                    },
                  }))
                }
                className="w-full h-12 px-4 text-xl font-bold tabular-nums text-zinc-50 bg-zinc-950 border border-zinc-700 rounded-lg focus:outline-none focus:border-purple-500"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {QUICK_QUANTITIES.map((qty) => (
                  <button
                    key={qty}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        quote: { ...prev.quote, quantity: qty },
                      }))
                    }
                    className={`px-2.5 py-1 text-xs font-medium rounded-md tabular-nums transition-colors cursor-pointer ${
                      state.quote.quantity === qty
                        ? 'bg-purple-600 text-white'
                        : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                    }`}
                  >
                    {qty}
                  </button>
                ))}
              </div>
            </div>

            {/* Dimensions */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="quote-width"
                  className="text-xs font-semibold text-zinc-300"
                >
                  {state.quote.linkSquare ? 'Medida (cm)' : 'Ancho × Alto (cm)'}
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      quote: {
                        ...prev.quote,
                        linkSquare: !prev.quote.linkSquare,
                        heightCm: !prev.quote.linkSquare
                          ? prev.quote.widthCm
                          : prev.quote.heightCm,
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-purple-400 hover:text-purple-300 cursor-pointer"
                >
                  {state.quote.linkSquare ? (
                    <>
                      <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Cuadrado / Circular</span>
                    </>
                  ) : (
                    <>
                      <Unlink2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Medida rectangular</span>
                    </>
                  )}
                </button>
              </div>

              {state.quote.linkSquare ? (
                <input
                  id="quote-width"
                  type="number"
                  min={1}
                  max={50}
                  step={0.5}
                  value={state.quote.widthCm}
                  onChange={(e) => {
                    const val = Math.max(1, Number(e.target.value) || 1);
                    onChange((prev) => ({
                      ...prev,
                      quote: { ...prev.quote, widthCm: val, heightCm: val },
                    }));
                  }}
                  className="w-full h-12 px-4 text-xl font-bold tabular-nums text-zinc-50 bg-zinc-950 border border-zinc-700 rounded-lg focus:outline-none focus:border-purple-500"
                />
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    id="quote-width"
                    type="number"
                    min={1}
                    max={50}
                    step={0.5}
                    aria-label="Ancho en cm"
                    value={state.quote.widthCm}
                    onChange={(e) => {
                      const val = Math.max(1, Number(e.target.value) || 1);
                      onChange((prev) => ({
                        ...prev,
                        quote: { ...prev.quote, widthCm: val },
                      }));
                    }}
                    className="w-full h-12 px-3 text-lg font-bold tabular-nums text-zinc-50 bg-zinc-950 border border-zinc-700 rounded-lg focus:outline-none focus:border-purple-500"
                  />
                  <input
                    id="quote-height"
                    type="number"
                    min={1}
                    max={50}
                    step={0.5}
                    aria-label="Alto en cm"
                    value={state.quote.heightCm}
                    onChange={(e) => {
                      const val = Math.max(1, Number(e.target.value) || 1);
                      onChange((prev) => ({
                        ...prev,
                        quote: { ...prev.quote, heightCm: val },
                      }));
                    }}
                    className="w-full h-12 px-3 text-lg font-bold tabular-nums text-zinc-50 bg-zinc-950 border border-zinc-700 rounded-lg focus:outline-none focus:border-purple-500"
                  />
                </div>
              )}

              <div className="flex flex-wrap gap-1.5 mt-2">
                {QUICK_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        quote: {
                          ...prev.quote,
                          widthCm: sz,
                          heightCm: sz,
                          linkSquare: true,
                        },
                      }))
                    }
                    className={`px-2.5 py-1 text-xs font-medium rounded-md tabular-nums transition-colors cursor-pointer ${
                      state.quote.widthCm === sz && state.quote.heightCm === sz
                        ? 'bg-purple-600 text-white'
                        : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                    }`}
                  >
                    {sz} cm
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Shape segmented selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-800">
            <span className="text-xs font-semibold text-zinc-300">
              Forma del sticker en la hoja
            </span>
            <div className="inline-flex items-center p-1 bg-zinc-950 border border-zinc-800 rounded-lg">
              <button
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    sheetConfig: { ...prev.sheetConfig, shape: 'round' },
                  }))
                }
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  state.sheetConfig.shape === 'round'
                    ? 'bg-purple-600 text-white'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                Redondo / Troquelado
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    sheetConfig: { ...prev.sheetConfig, shape: 'square' },
                  }))
                }
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  state.sheetConfig.shape === 'square'
                    ? 'bg-purple-600 text-white'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                Cuadrado / Rectangular
              </button>
            </div>
          </div>

          {/* Complexity Selector */}
          <div>
            <div className="flex items-baseline justify-between mb-2.5">
              <span className="text-xs font-semibold text-zinc-300">
                ¿Qué tan detallado es el diseño?
              </span>
              <span className="text-xs text-zinc-400">
                Afecta el tiempo de corte y depilado
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {COMPLEXITY_OPTIONS.map((opt) => {
                const isSelected = state.quote.complexity === opt.id;
                const price = complexityPrices[opt.id].sellingPricePerSticker;
                const cost = complexityPrices[opt.id].creationCostPerSticker;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        quote: { ...prev.quote, complexity: opt.id },
                      }))
                    }
                    className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-purple-500 ${
                      isSelected
                        ? 'bg-purple-950/40 border-purple-500'
                        : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-semibold ${opt.badgeColor}`}>
                        {opt.title}
                      </span>
                      <span className="text-[11px] text-zinc-400 tabular-nums">
                        {state.complexityMultipliers[opt.id]}×
                      </span>
                    </div>
                    <div className="text-xl font-bold text-zinc-50 tabular-nums font-display mt-1.5">
                      {formatMoney(price, state.currencyCode)}
                    </div>
                    <div className="text-[11px] text-zinc-400 tabular-nums mt-0.5">
                      Costo creación: {formatMoney(cost, state.currencyCode)}
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-1.5 leading-snug">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Sheet Packing Visualizer */}
        <SheetVisualizer
          sheetConfig={state.sheetConfig}
          stickerWidthCm={state.quote.widthCm}
          stickerHeightCm={state.quote.heightCm}
          layout={unitCalc.layout}
          onUpdateSheetConfig={(patch) =>
            onChange((prev) => ({
              ...prev,
              sheetConfig: { ...prev.sheetConfig, ...patch },
            }))
          }
        />
      </div>

      {/* RIGHT COLUMN: Hero Quote Summary, Margin Slider & Cost Breakdown */}
      <div className="lg:col-span-5 space-y-6">
        {/* Main Quote Result Card */}
        <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-red-400">
                Precio sugerido de venta
              </div>
              <div className="text-4xl font-extrabold text-zinc-50 tabular-nums font-display tracking-tight mt-1">
                {formatMoney(quoteResult.effectivePricePerSticker, state.currencyCode)}
                <span className="text-sm font-medium text-zinc-400 ml-1.5">
                  / sticker
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1 tabular-nums">
                {quoteResult.quantity} pzs de{' '}
                {state.quote.linkSquare
                  ? `${state.quote.widthCm} cm`
                  : `${state.quote.widthCm}×${state.quote.heightCm} cm`}{' '}
                · {getComplexityLabel(state.quote.complexity)}
              </p>
            </div>

            <div className="text-right">
              <div className="text-xs font-medium text-zinc-400">
                Total del pedido
              </div>
              <div className="text-2xl font-bold text-zinc-50 tabular-nums font-display mt-0.5">
                {formatMoney(quoteResult.totalSellingPrice, state.currencyCode)}
              </div>
              <div className="text-xs text-purple-400 font-semibold tabular-nums mt-0.5">
                Ganancia: {formatMoney(quoteResult.totalNetProfit, state.currencyCode)}
              </div>
            </div>
          </div>

          {/* 4-cell KPI summary */}
          <div className="grid grid-cols-2 gap-px bg-zinc-800 border border-zinc-800 rounded-lg overflow-hidden">
            <div className="bg-zinc-950 p-3">
              <div className="text-[11px] text-zinc-400">Costo de creación</div>
              <div className="text-sm font-bold text-zinc-100 tabular-nums mt-0.5">
                {formatMoney(unitCalc.creationCostPerSticker, state.currencyCode)}{' '}
                <span className="font-normal text-zinc-400 text-xs">
                  ({formatMoney(quoteResult.totalCreationCost, state.currencyCode)} total)
                </span>
              </div>
            </div>
            <div className="bg-zinc-950 p-3">
              <div className="text-[11px] text-zinc-400">Hojas a imprimir</div>
              <div className="text-sm font-bold text-zinc-100 tabular-nums mt-0.5">
                {quoteResult.sheetsNeeded}{' '}
                {quoteResult.sheetsNeeded === 1 ? 'hoja' : 'hojas'}{' '}
                <span className="font-normal text-zinc-400 text-xs">
                  ({unitCalc.perSheet} pzs/hoja)
                </span>
              </div>
            </div>
            <div className="bg-zinc-950 p-3">
              <div className="text-[11px] text-zinc-400">Pedido mínimo</div>
              <div className="text-sm font-bold text-zinc-100 tabular-nums mt-0.5">
                {unitCalc.perSheet} piezas
              </div>
            </div>
            <div className="bg-zinc-950 p-3">
              <div className="text-[11px] text-zinc-400">Tu tiempo estimado</div>
              <div className="text-sm font-bold text-zinc-100 tabular-nums mt-0.5">
                {Math.round(quoteResult.totalMinutes)} min
              </div>
            </div>
          </div>

          {/* Smart Sheet Optimization Alerts */}
          {quoteResult.quantity < unitCalc.perSheet && (
            <div className="flex items-start gap-2.5 p-3 bg-red-950/40 border border-red-800/70 rounded-lg text-xs text-red-200">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <strong>Pedido debajo del mínimo de 1 hoja ({unitCalc.perSheet} pzs).</strong>{' '}
                Aunque imprimas menos piezas, gastas la hoja completa ({formatMoney(unitCalc.realCostPerSheet, state.currencyCode)} de costo real). Se recomienda cobrar al menos 1 hoja ({formatMoney(unitCalc.sellingPricePerSheet, state.currencyCode)}).
              </div>
            </div>
          )}

          {quoteResult.quantity >= unitCalc.perSheet && quoteResult.spareSpotsOnLastSheet > 0 && (
            <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-300 leading-relaxed">
              Te sobran{' '}
              <strong className="text-zinc-50 tabular-nums">
                {quoteResult.spareSpotsOnLastSheet} lugares
              </strong>{' '}
              en la última hoja. Si tu cliente completa a{' '}
              <button
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    quote: { ...prev.quote, quantity: quoteResult.totalCapacity },
                  }))
                }
                className="font-semibold text-purple-400 hover:text-purple-300 hover:underline cursor-pointer tabular-nums"
              >
                {quoteResult.totalCapacity} piezas
              </button>
              , no gastas otra hoja extra.
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleCopyQuote}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Cotización copiada</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copiar resumen para cliente</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('costs')}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-zinc-200 bg-zinc-950 border border-zinc-700 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Editar costos</span>
            </button>
          </div>
        </section>

        {/* Quick Profit Margin Control */}
        <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-zinc-50">
                Tu margen de ganancia
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                {state.marginConfig.useTierMargins
                  ? 'Usando margen personalizado por tamaño'
                  : state.marginConfig.mode === 'margin'
                    ? 'Margen sobre el precio de venta'
                    : 'Incremento (markup) sobre costo'}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <input
                type="number"
                aria-label="Porcentaje de margen de ganancia"
                min={1}
                max={300}
                value={unitCalc.appliedMarginPercent}
                onChange={(e) => {
                  const val = Math.max(0, Math.min(300, Number(e.target.value) || 0));
                  onChange((prev) => ({
                    ...prev,
                    marginConfig: {
                      ...prev.marginConfig,
                      useTierMargins: false,
                      globalPercent: val,
                    },
                  }));
                }}
                className="w-20 h-9 px-2.5 text-right text-base font-bold tabular-nums text-zinc-50 bg-zinc-950 border border-zinc-700 rounded-lg focus:outline-none focus:border-purple-500"
              />
              <span className="text-sm font-semibold text-zinc-400">%</span>
            </div>
          </div>

          <input
            type="range"
            aria-label="Deslizador de margen de ganancia"
            min={10}
            max={85}
            step={1}
            value={Math.min(85, unitCalc.appliedMarginPercent)}
            onChange={(e) => {
              const val = Number(e.target.value);
              onChange((prev) => ({
                ...prev,
                marginConfig: {
                  ...prev.marginConfig,
                  useTierMargins: false,
                  globalPercent: val,
                },
              }));
            }}
            className="w-full accent-purple-500 cursor-pointer"
          />

          <div className="grid grid-cols-4 gap-2">
            {MARGIN_PRESETS.map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    marginConfig: {
                      ...prev.marginConfig,
                      useTierMargins: false,
                      globalPercent: pct,
                    },
                  }))
                }
                className={`py-2 text-xs font-semibold rounded-lg border tabular-nums transition-colors cursor-pointer ${
                  unitCalc.appliedMarginPercent === pct && !state.marginConfig.useTierMargins
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                {pct}%
              </button>
            ))}
          </div>

          <p className="text-xs text-zinc-300 bg-zinc-950 border border-zinc-800 rounded-lg p-3 leading-relaxed tabular-nums">
            Con <strong className="text-zinc-50">{unitCalc.appliedMarginPercent}%</strong> de ganancia, los{' '}
            {quoteResult.quantity} stickers salen en{' '}
            <strong className="text-zinc-50">{formatMoney(quoteResult.effectivePricePerSticker, state.currencyCode)}</strong>{' '}
            c/u y te quedan{' '}
            <strong className="text-purple-400">
              {formatMoney(quoteResult.totalNetProfit, state.currencyCode)}
            </strong>{' '}
            libres. Si cambias a {altMargin}%, saldrían en{' '}
            <strong className="text-zinc-50">{formatMoney(altQuote.effectivePricePerSticker, state.currencyCode)}</strong>{' '}
            c/u y te quedarían{' '}
            <strong className="text-zinc-50">{formatMoney(altQuote.totalNetProfit, state.currencyCode)}</strong>.
          </p>
        </section>

        {/* Sheet Cost Breakdown */}
        <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-zinc-50">
              Desglose real por 1 hoja ({unitCalc.perSheet} pzs)
            </h3>
            <span className="text-xs text-zinc-400 tabular-nums">
              {unitCalc.minutesPerSheet.toFixed(1)} min / hoja
            </span>
          </div>

          <dl className="divide-y divide-zinc-800 text-sm">
            <div className="py-2 flex justify-between gap-4">
              <dt className="text-zinc-400">Materiales (papel/vinil, tintas y empaque)</dt>
              <dd className="font-mono tabular-nums font-medium text-zinc-100">
                {formatMoney(unitCalc.materialCostPerSheet, state.currencyCode)}
              </dd>
            </div>
            <div className="py-2 flex justify-between gap-4">
              <dt className="text-zinc-400">Costos fijos y tu tiempo</dt>
              <dd className="font-mono tabular-nums font-medium text-zinc-100">
                {formatMoney(unitCalc.fixedCostPerSheet, state.currencyCode)}
              </dd>
            </div>
            <div className="py-2 flex justify-between gap-4">
              <dt className="text-zinc-400">Desgaste de herramientas</dt>
              <dd className="font-mono tabular-nums font-medium text-zinc-100">
                {formatMoney(unitCalc.toolsCostPerSheet, state.currencyCode)}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4 bg-zinc-950 -mx-2 px-2 rounded">
              <dt className="font-semibold text-zinc-50">Costo real de creación por hoja</dt>
              <dd className="font-mono tabular-nums font-bold text-zinc-50">
                {formatMoney(unitCalc.realCostPerSheet, state.currencyCode)}
              </dd>
            </div>
            <div className="py-2 flex justify-between gap-4">
              <dt className="text-zinc-400">
                Reservas e impuestos ({unitCalc.protectionPercentTotal}%)
              </dt>
              <dd className="font-mono tabular-nums font-medium text-zinc-100">
                {formatMoney(unitCalc.protectionCostPerSheet, state.currencyCode)}
              </dd>
            </div>
            <div className="py-2 flex justify-between gap-4">
              <dt className="text-zinc-400">
                Tu ganancia neta ({unitCalc.appliedMarginPercent}%)
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-purple-400">
                {formatMoney(unitCalc.profitPerSheet, state.currencyCode)}
              </dd>
            </div>
            <div className="pt-2.5 flex justify-between gap-4 border-t border-zinc-800">
              <dt className="font-bold text-zinc-50">Precio total de la hoja</dt>
              <dd className="font-mono tabular-nums font-bold text-red-400 text-base">
                {formatMoney(unitCalc.sellingPricePerSheet, state.currencyCode)}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
};
