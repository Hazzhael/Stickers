import React, { useState } from 'react';
import {
  CalculatorState,
  ComplexityLevel,
  SizeTier,
  StickerSizeItem,
} from '../types/calculator';
import {
  calculateStickerUnit,
  formatMoney,
  getSizeTier,
  getTierLabel,
} from '../utils/calculations';
import { CURRENCIES } from '../data/defaults';
import { Download, Printer, Plus, Trash2, Copy, Check, ArrowUpRight } from 'lucide-react';

interface PricingMatrixProps {
  state: CalculatorState;
  onChange: (updater: (prev: CalculatorState) => CalculatorState) => void;
  onSelectSizeForQuote: (widthCm: number, heightCm: number, complexity: ComplexityLevel) => void;
}

type MatrixViewMode = 'selling' | 'cost' | 'profit';

export const PricingMatrix: React.FC<PricingMatrixProps> = ({
  state,
  onChange,
  onSelectSizeForQuote,
}) => {
  const [viewMode, setViewMode] = useState<MatrixViewMode>('selling');
  const [newWidth, setNewWidth] = useState<string>('9');
  const [newHeight, setNewHeight] = useState<string>('5');
  const [copiedList, setCopiedList] = useState(false);

  const currency = CURRENCIES.find((c) => c.code === state.currencyCode) || CURRENCIES[0];

  const rowsWithCalcs = state.sizeCatalog.map((item) => {
    const simple = calculateStickerUnit(state, item.widthCm, item.heightCm, 'simple', null);
    const medium = calculateStickerUnit(state, item.widthCm, item.heightCm, 'medium', null);
    const detailed = calculateStickerUnit(state, item.widthCm, item.heightCm, 'detailed', null);
    const tier = getSizeTier(item.widthCm, item.heightCm);
    return { item, tier, simple, medium, detailed };
  });

  const tiers: SizeTier[] = ['small', 'medium', 'large'];

  const handleAddSize = (e: React.FormEvent) => {
    e.preventDefault();
    const w = Math.max(1, Math.min(40, parseFloat(newWidth) || 0));
    const h = Math.max(1, Math.min(40, parseFloat(newHeight) || 0));
    if (!w || !h) return;

    const label = `${w} × ${h} cm`;
    const newItem: StickerSizeItem = {
      id: `custom-${Date.now()}`,
      label,
      widthCm: w,
      heightCm: h,
      isCustom: true,
    };

    onChange((prev) => ({
      ...prev,
      sizeCatalog: [...prev.sizeCatalog, newItem].sort(
        (a, b) => Math.max(a.widthCm, a.heightCm) - Math.max(b.widthCm, b.heightCm)
      ),
    }));
  };

  const handleRemoveSize = (id: string) => {
    onChange((prev) => ({
      ...prev,
      sizeCatalog: prev.sizeCatalog.filter((s) => s.id !== id),
    }));
  };

  const handleDownloadCsv = () => {
    const headers = [
      'Medida',
      'Categoria',
      'Pedido Minimo (pzs)',
      'Costo Creacion Simple',
      'Precio Venta Simple',
      'Ganancia Simple',
      'Costo Creacion Medio',
      'Precio Venta Medio',
      'Ganancia Medio',
      'Costo Creacion Con Detalle',
      'Precio Venta Con Detalle',
      'Ganancia Con Detalle',
    ];
    const lines = rowsWithCalcs.map(({ item, tier, simple, medium, detailed }) => [
      `"${item.label}"`,
      `"${getTierLabel(tier)}"`,
      simple.perSheet,
      simple.creationCostPerSticker.toFixed(2),
      simple.sellingPricePerSticker.toFixed(2),
      simple.netProfitPerSticker.toFixed(2),
      medium.creationCostPerSticker.toFixed(2),
      medium.sellingPricePerSticker.toFixed(2),
      medium.netProfitPerSticker.toFixed(2),
      detailed.creationCostPerSticker.toFixed(2),
      detailed.sellingPricePerSticker.toFixed(2),
      detailed.netProfitPerSticker.toFixed(2),
    ]);
    const csvContent = [headers.join(','), ...lines.map((l) => l.join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tabla-precios-stickers-${state.currencyCode}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyClientTable = () => {
    const lines = [
      `Lista de Precios de Stickers (${currency.code})`,
      `Pedido mínimo equivalente a 1 hoja según tamaño:`,
      '',
      ...rowsWithCalcs.map(
        ({ item, simple, medium, detailed }) =>
          `• ${item.label} (mín. ${simple.perSheet} pzs): Simple ${formatMoney(simple.sellingPricePerSticker, state.currencyCode)} | Medio ${formatMoney(medium.sellingPricePerSticker, state.currencyCode)} | Con detalle ${formatMoney(detailed.sellingPricePerSticker, state.currencyCode)}`
      ),
    ];
    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      setCopiedList(true);
      setTimeout(() => setCopiedList(false), 2200);
    });
  };

  const getCellValue = (calc: ReturnType<typeof calculateStickerUnit>) => {
    if (viewMode === 'selling') return calc.sellingPricePerSticker;
    if (viewMode === 'cost') return calc.creationCostPerSticker;
    return calc.netProfitPerSticker;
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls Bar */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 no-print">
        <div>
          <h2 className="text-lg font-bold text-zinc-50">
            Tabla de precios por tamaño
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Compara costo real de creación, precio de venta al cliente y ganancia neta por pieza según medida y detalle
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented View Toggle */}
          <div className="inline-flex items-center p-1 bg-zinc-950 border border-zinc-800 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('selling')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'selling'
                  ? 'bg-red-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Lo que cobras
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cost')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'cost'
                  ? 'bg-zinc-800 text-zinc-50'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Costo de creación
            </button>
            <button
              type="button"
              onClick={() => setViewMode('profit')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'profit'
                  ? 'bg-purple-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Lo que te queda
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyClientTable}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-zinc-200 bg-zinc-950 border border-zinc-700 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copiedList ? (
              <>
                <Check className="w-3.5 h-3.5 text-purple-400" aria-hidden="true" />
                <span>Copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copiar lista</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Descargar CSV</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Imprimir / PDF</span>
          </button>
        </div>
      </div>

      {/* Main Matrix Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden print-only-clean">
        <div className="px-5 py-4 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2 bg-zinc-950/60">
          <div className="text-xs font-semibold text-zinc-200">
            {viewMode === 'selling' && 'Mostrando: Precio sugerido de venta por sticker'}
            {viewMode === 'cost' && 'Mostrando: Costo real de creación por sticker (material + fijos + herramientas)'}
            {viewMode === 'profit' && 'Mostrando: Ganancia neta libre por cada sticker vendido'}
          </div>
          <div className="text-xs text-zinc-400 tabular-nums">
            Moneda: {currency.name} ({currency.code}) · Margen:{' '}
            {state.marginConfig.useTierMargins
              ? `Por tamaño (${state.marginConfig.tierMargins.small}% / ${state.marginConfig.tierMargins.medium}% / ${state.marginConfig.tierMargins.large}%)`
              : `${state.marginConfig.globalPercent}%`}{' '}
            · Área: {state.sheetConfig.areaWidthCm} × {state.sheetConfig.areaHeightCm} cm
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950 text-xs font-semibold text-zinc-400">
                <th className="py-3 px-4 sm:px-5">Medida</th>
                <th className="py-3 px-4 text-right text-zinc-200">Simple</th>
                <th className="py-3 px-4 text-right text-purple-400">Medio</th>
                <th className="py-3 px-4 text-right text-red-400">Con detalle</th>
                <th className="py-3 px-4 text-right">Pedido mínimo</th>
                <th className="py-3 px-4 text-right no-print">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80 text-sm">
              {tiers.map((tier) => {
                const tierRows = rowsWithCalcs.filter((r) => r.tier === tier);
                if (tierRows.length === 0) return null;

                return (
                  <React.Fragment key={tier}>
                    <tr className="bg-zinc-950/80 border-y border-zinc-800">
                      <td
                        colSpan={6}
                        className="py-2 px-4 sm:px-5 text-xs font-bold text-purple-300"
                      >
                        {getTierLabel(tier)}
                        {state.marginConfig.useTierMargins && (
                          <span className="ml-2 font-normal text-zinc-400 tabular-nums">
                            (Margen aplicado: {state.marginConfig.tierMargins[tier]}%)
                          </span>
                        )}
                      </td>
                    </tr>
                    {tierRows.map(({ item, simple, medium, detailed }) => {
                      const isCurrentQuoteSize =
                        Math.abs(item.widthCm - state.quote.widthCm) < 0.05 &&
                        Math.abs(item.heightCm - state.quote.heightCm) < 0.05;

                      return (
                        <tr
                          key={item.id}
                          className={`transition-colors hover:bg-zinc-800/50 ${
                            isCurrentQuoteSize ? 'bg-purple-950/30' : ''
                          }`}
                        >
                          <td className="py-3 px-4 sm:px-5 font-medium text-zinc-100 tabular-nums">
                            <span>{item.label}</span>
                            {isCurrentQuoteSize && (
                              <span className="ml-2 text-[11px] font-medium text-red-400">
                                · En cotizador
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-zinc-100">
                            <button
                              type="button"
                              onClick={() =>
                                onSelectSizeForQuote(item.widthCm, item.heightCm, 'simple')
                              }
                              className="hover:text-purple-400 cursor-pointer"
                              title="Cotizar esta medida en Simple"
                            >
                              {formatMoney(getCellValue(simple), state.currencyCode)}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-zinc-100">
                            <button
                              type="button"
                              onClick={() =>
                                onSelectSizeForQuote(item.widthCm, item.heightCm, 'medium')
                              }
                              className="hover:text-purple-400 cursor-pointer"
                              title="Cotizar esta medida en Medio"
                            >
                              {formatMoney(getCellValue(medium), state.currencyCode)}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-zinc-100">
                            <button
                              type="button"
                              onClick={() =>
                                onSelectSizeForQuote(item.widthCm, item.heightCm, 'detailed')
                              }
                              className="hover:text-red-400 cursor-pointer"
                              title="Cotizar esta medida Con detalle"
                            >
                              {formatMoney(getCellValue(detailed), state.currencyCode)}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-zinc-300 font-medium">
                            {simple.perSheet} pzs
                          </td>
                          <td className="py-3 px-4 text-right no-print">
                            <div className="inline-flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  onSelectSizeForQuote(
                                    item.widthCm,
                                    item.heightCm,
                                    state.quote.complexity
                                  )
                                }
                                className="inline-flex items-center gap-1 text-xs font-semibold text-purple-400 hover:text-purple-300 cursor-pointer"
                              >
                                <span>Cotizar</span>
                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              {state.sizeCatalog.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveSize(item.id)}
                                  aria-label={`Eliminar medida ${item.label}`}
                                  className="p-1 text-zinc-500 hover:text-red-400 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Custom Size Bar */}
      <form
        onSubmit={handleAddSize}
        className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-wrap items-end gap-4 no-print"
      >
        <div>
          <h3 className="text-sm font-semibold text-zinc-50">
            Agregar medida personalizada a tu tabla
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Incluye tamaños cuadrados o rectangulares (ej. 9 × 5 cm, 15 × 10 cm)
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3 ml-auto">
          <div>
            <label htmlFor="new-size-w" className="block text-xs font-medium text-zinc-300 mb-1">
              Ancho (cm)
            </label>
            <input
              id="new-size-w"
              type="number"
              min={1}
              max={40}
              step={0.5}
              value={newWidth}
              onChange={(e) => setNewWidth(e.target.value)}
              className="w-24 h-10 px-3 text-sm tabular-nums bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
            />
          </div>
          <div>
            <label htmlFor="new-size-h" className="block text-xs font-medium text-zinc-300 mb-1">
              Alto (cm)
            </label>
            <input
              id="new-size-h"
              type="number"
              min={1}
              max={40}
              step={0.5}
              value={newHeight}
              onChange={(e) => setNewHeight(e.target.value)}
              className="w-24 h-10 px-3 text-sm tabular-nums bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Agregar medida</span>
          </button>
        </div>
      </form>
    </div>
  );
};
