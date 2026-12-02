import React, { useState } from 'react';
import {
  CalculatorState,
  ComplexityLevel,
  ProtectionPercentItem,
  TimeCalibrationSample,
} from '../types/calculator';
import { calculateStickerUnit, formatMoney } from '../utils/calculations';
import { Plus, Trash2 } from 'lucide-react';

interface MarginsAndTimesManagerProps {
  state: CalculatorState;
  onChange: (updater: (prev: CalculatorState) => CalculatorState) => void;
}

export const MarginsAndTimesManager: React.FC<MarginsAndTimesManagerProps> = ({
  state,
  onChange,
}) => {
  const [newPctName, setNewPctName] = useState('');
  const [newPctValue, setNewPctValue] = useState('3');

  const totalProtection = state.protectionPercents.reduce(
    (sum, item) => sum + Math.max(0, item.percent),
    0
  );

  const previewSmall = calculateStickerUnit(state, 3, 3, 'simple', null);
  const previewMedium = calculateStickerUnit(state, 5, 5, 'simple', null);
  const previewLarge = calculateStickerUnit(state, 8, 8, 'simple', null);

  const updateProtection = (id: string, patch: Partial<ProtectionPercentItem>) => {
    onChange((prev) => ({
      ...prev,
      protectionPercents: prev.protectionPercents.map((p) =>
        p.id === id ? { ...p, ...patch } : p
      ),
    }));
  };

  const handleAddProtection = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newPctName.trim();
    if (!name) return;
    const pct = Math.max(0, Math.min(100, parseFloat(newPctValue) || 0));

    onChange((prev) => ({
      ...prev,
      protectionPercents: [
        ...prev.protectionPercents,
        {
          id: `pct-${Date.now()}`,
          name,
          description: 'Porcentaje personalizado',
          percent: pct,
        },
      ],
    }));
    setNewPctName('');
  };

  const updateSample = (id: string, patch: Partial<TimeCalibrationSample>) => {
    onChange((prev) => ({
      ...prev,
      timeSamples: prev.timeSamples.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const updateMultiplier = (level: ComplexityLevel, val: number) => {
    onChange((prev) => ({
      ...prev,
      complexityMultipliers: {
        ...prev.complexityMultipliers,
        [level]: Math.max(0.5, val),
      },
    }));
  };

  return (
    <div className="space-y-8">
      {/* SECTION 1: Custom Profit Margins */}
      <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-zinc-50">
              1. Gestión de márgenes de ganancia personalizados
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Elige cómo calcular tu utilidad y asigna márgenes globales o distintos por tamaño y detalle
            </p>
          </div>

          <div className="inline-flex items-center p-1 bg-zinc-950 border border-zinc-800 rounded-lg">
            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  marginConfig: { ...prev.marginConfig, mode: 'margin' },
                }))
              }
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                state.marginConfig.mode === 'margin'
                  ? 'bg-purple-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Margen sobre venta
            </button>
            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  marginConfig: { ...prev.marginConfig, mode: 'markup' },
                }))
              }
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                state.marginConfig.mode === 'markup'
                  ? 'bg-purple-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Aumento sobre costo (Markup)
            </button>
          </div>
        </div>

        <div className="p-3.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-300 leading-relaxed">
          {state.marginConfig.mode === 'margin' ? (
            <>
              <strong className="text-zinc-100">Margen sobre venta (recomendado):</strong> Significa que de cada peso/dólar que cobras al cliente, ese porcentaje es tu ganancia libre (ej. con 50% de margen, si tu costo es $14.65 cobras $29.30 y te quedas con $14.65).
            </>
          ) : (
            <>
              <strong className="text-zinc-100">Aumento sobre costo (Markup):</strong> Al costo real de creación se le suma exactamente ese porcentaje encima (ej. con 50% de aumento, si tu costo es $14.65 cobras $21.98 y ganas $7.33).
            </>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div
            className={`p-4 rounded-xl border transition-colors ${
              !state.marginConfig.useTierMargins
                ? 'border-purple-500 bg-purple-950/30'
                : 'border-zinc-800 bg-zinc-950'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <label className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="radio"
                  name="margin-strategy"
                  checked={!state.marginConfig.useTierMargins}
                  onChange={() =>
                    onChange((prev) => ({
                      ...prev,
                      marginConfig: { ...prev.marginConfig, useTierMargins: false },
                    }))
                  }
                  className="accent-purple-500 w-4 h-4 cursor-pointer"
                />
                <span className="text-sm font-bold text-zinc-100">
                  Margen único para todas las medidas
                </span>
              </label>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="range"
                min={5}
                max={85}
                value={Math.min(85, state.marginConfig.globalPercent)}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    marginConfig: {
                      ...prev.marginConfig,
                      useTierMargins: false,
                      globalPercent: Number(e.target.value),
                    },
                  }))
                }
                className="flex-1 accent-purple-500 cursor-pointer"
              />
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={0}
                  max={300}
                  value={state.marginConfig.globalPercent}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      marginConfig: {
                        ...prev.marginConfig,
                        useTierMargins: false,
                        globalPercent: Math.max(0, Number(e.target.value) || 0),
                      },
                    }))
                  }
                  className="w-20 h-9 px-2.5 text-right font-mono tabular-nums font-bold text-sm bg-zinc-900 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
                />
                <span className="text-xs font-semibold text-zinc-400">%</span>
              </div>
            </div>
          </div>

          <div
            className={`p-4 rounded-xl border transition-colors ${
              state.marginConfig.useTierMargins
                ? 'border-purple-500 bg-purple-950/30'
                : 'border-zinc-800 bg-zinc-950'
            }`}
          >
            <label className="inline-flex items-center gap-2.5 cursor-pointer mb-3">
              <input
                type="radio"
                name="margin-strategy"
                checked={state.marginConfig.useTierMargins}
                onChange={() =>
                  onChange((prev) => ({
                    ...prev,
                    marginConfig: { ...prev.marginConfig, useTierMargins: true },
                  }))
                }
                className="accent-purple-500 w-4 h-4 cursor-pointer"
              />
              <span className="text-sm font-bold text-zinc-100">
                Márgenes personalizados por tamaño
              </span>
            </label>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Chicos (≤3 cm)
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={0}
                    max={300}
                    value={state.marginConfig.tierMargins.small}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        marginConfig: {
                          ...prev.marginConfig,
                          useTierMargins: true,
                          tierMargins: {
                            ...prev.marginConfig.tierMargins,
                            small: Math.max(0, Number(e.target.value) || 0),
                          },
                        },
                      }))
                    }
                    className="w-full h-9 px-2 text-right font-mono tabular-nums text-sm bg-zinc-900 border border-zinc-700 text-zinc-100 rounded-md focus:outline-none focus:border-purple-500"
                  />
                  <span className="text-xs text-zinc-400">%</span>
                </div>
                <div className="text-[11px] text-zinc-400 mt-1 tabular-nums">
                  Ej 3cm: {formatMoney(previewSmall.sellingPricePerSticker, state.currencyCode)}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Medianos (4-6 cm)
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={0}
                    max={300}
                    value={state.marginConfig.tierMargins.medium}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        marginConfig: {
                          ...prev.marginConfig,
                          useTierMargins: true,
                          tierMargins: {
                            ...prev.marginConfig.tierMargins,
                            medium: Math.max(0, Number(e.target.value) || 0),
                          },
                        },
                      }))
                    }
                    className="w-full h-9 px-2 text-right font-mono tabular-nums text-sm bg-zinc-900 border border-zinc-700 text-zinc-100 rounded-md focus:outline-none focus:border-purple-500"
                  />
                  <span className="text-xs text-zinc-400">%</span>
                </div>
                <div className="text-[11px] text-zinc-400 mt-1 tabular-nums">
                  Ej 5cm: {formatMoney(previewMedium.sellingPricePerSticker, state.currencyCode)}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Grandes (≥7 cm)
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={0}
                    max={300}
                    value={state.marginConfig.tierMargins.large}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        marginConfig: {
                          ...prev.marginConfig,
                          useTierMargins: true,
                          tierMargins: {
                            ...prev.marginConfig.tierMargins,
                            large: Math.max(0, Number(e.target.value) || 0),
                          },
                        },
                      }))
                    }
                    className="w-full h-9 px-2 text-right font-mono tabular-nums text-sm bg-zinc-900 border border-zinc-700 text-zinc-100 rounded-md focus:outline-none focus:border-purple-500"
                  />
                  <span className="text-xs text-zinc-400">%</span>
                </div>
                <div className="text-[11px] text-zinc-400 mt-1 tabular-nums">
                  Ej 8cm: {formatMoney(previewLarge.sellingPricePerSticker, state.currencyCode)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Complexity Extra Margin Bonus */}
        <div className="pt-3 border-t border-zinc-800">
          <div className="text-xs font-semibold text-zinc-200 mb-2.5">
            Margen adicional opcional por nivel de detalle o diseño personalizado (%)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(['simple', 'medium', 'detailed'] as ComplexityLevel[]).map((lvl) => (
              <div
                key={lvl}
                className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800 rounded-lg"
              >
                <span className="text-xs font-medium text-zinc-300">
                  {lvl === 'simple'
                    ? 'Extra en Simple'
                    : lvl === 'medium'
                      ? 'Extra en Medio'
                      : 'Extra en Con detalle'}
                </span>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-zinc-500">+</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={state.marginConfig.complexityBonuses[lvl]}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        marginConfig: {
                          ...prev.marginConfig,
                          complexityBonuses: {
                            ...prev.marginConfig.complexityBonuses,
                            [lvl]: Math.max(0, Number(e.target.value) || 0),
                          },
                        },
                      }))
                    }
                    className="w-16 h-8 px-2 text-right font-mono tabular-nums text-xs bg-zinc-900 border border-zinc-700 text-zinc-100 rounded focus:outline-none focus:border-purple-500"
                  />
                  <span className="text-xs text-zinc-400">%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: Protection Percentages, Taxes & Platform Commissions */}
      <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-zinc-50">
              2. Porcentajes de protección, impuestos y comisiones
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Estos porcentajes se reservan antes de calcular tu utilidad para proteger tu ganancia ante errores, impuestos o pasarelas
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-zinc-400">Suman en total: </span>
            <span className="text-base font-bold font-mono tabular-nums text-red-400">
              {totalProtection}%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {state.protectionPercents.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 p-3.5 bg-zinc-950 border border-zinc-800 rounded-lg"
            >
              <div className="min-w-0">
                <input
                  type="text"
                  aria-label="Nombre de porcentaje"
                  value={item.name}
                  onChange={(e) => updateProtection(item.id, { name: e.target.value })}
                  className="w-full text-sm font-semibold text-zinc-100 bg-transparent focus:outline-none focus:underline"
                />
                <p className="text-[11px] text-zinc-400 truncate">{item.description}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="number"
                  aria-label={`Porcentaje de ${item.name}`}
                  min={0}
                  max={100}
                  step="any"
                  value={item.percent}
                  onChange={(e) =>
                    updateProtection(item.id, {
                      percent: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-20 h-9 px-2.5 text-right font-mono tabular-nums text-sm bg-zinc-900 border border-zinc-700 text-zinc-100 rounded-md focus:outline-none focus:border-purple-500"
                />
                <span className="text-xs text-zinc-400">%</span>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      protectionPercents: prev.protectionPercents.filter(
                        (p) => p.id !== item.id
                      ),
                    }))
                  }
                  aria-label={`Eliminar ${item.name}`}
                  className="p-1 text-zinc-500 hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddProtection} className="flex flex-wrap items-end gap-3 pt-1">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="new-pct-name" className="block text-xs font-medium text-zinc-300 mb-1">
              Agregar otro porcentaje o comisión
            </label>
            <input
              id="new-pct-name"
              type="text"
              placeholder="Ej. Fondo de reinversión, descuento mayorista..."
              value={newPctName}
              onChange={(e) => setNewPctName(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 rounded-lg focus:outline-none focus:border-purple-500"
            />
          </div>
          <div className="w-28">
            <label htmlFor="new-pct-val" className="block text-xs font-medium text-zinc-300 mb-1">
              Porcentaje (%)
            </label>
            <input
              id="new-pct-val"
              type="number"
              min={0}
              max={100}
              step="any"
              value={newPctValue}
              onChange={(e) => setNewPctValue(e.target.value)}
              className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Agregar porcentaje</span>
          </button>
        </form>
      </section>

      {/* SECTION 3: Production Time Calibration & Multipliers */}
      <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-zinc-50">
            3. Calibración de tiempos de producción
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Cronometra 3 hojas reales (imprimir, laminar, cortar y despegar) y ajusta cuántas veces más tarda un diseño detallado
          </p>
        </div>

        <div className="overflow-x-auto border border-zinc-800 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-950 border-b border-zinc-800 text-xs font-semibold text-zinc-400">
                <th className="py-2.5 px-4">Muestra</th>
                <th className="py-2.5 px-4 text-right">Medida (cm)</th>
                <th className="py-2.5 px-4 text-right">Stickers / hoja</th>
                <th className="py-2.5 px-4 text-right">Minutos totales</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80 text-sm">
              {state.timeSamples.map((sample) => (
                <tr key={sample.id}>
                  <td className="py-2.5 px-4 font-medium text-zinc-100">{sample.label}</td>
                  <td className="py-2.5 px-4 text-right">
                    <input
                      type="number"
                      min={1}
                      step={0.5}
                      value={sample.sizeCm}
                      onChange={(e) =>
                        updateSample(sample.id, {
                          sizeCm: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-20 h-9 px-2.5 text-right font-mono tabular-nums text-sm bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-md focus:outline-none focus:border-purple-500"
                    />
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <input
                      type="number"
                      min={1}
                      value={sample.stickersPerSheet}
                      onChange={(e) =>
                        updateSample(sample.id, {
                          stickersPerSheet: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-24 h-9 px-2.5 text-right font-mono tabular-nums text-sm bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-md focus:outline-none focus:border-purple-500"
                    />
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <input
                      type="number"
                      min={1}
                      step={0.5}
                      value={sample.minutesPerSheet}
                      onChange={(e) =>
                        updateSample(sample.id, {
                          minutesPerSheet: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-24 h-9 px-2.5 text-right font-mono tabular-nums text-sm bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-md focus:outline-none focus:border-purple-500"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
            <div className="text-xs font-semibold text-zinc-200 mb-1">
              Multiplicador Simple
            </div>
            <p className="text-[11px] text-zinc-400 mb-2">
              Base de referencia (ej. 1.0×)
            </p>
            <input
              type="number"
              min={0.5}
              max={5}
              step={0.1}
              value={state.complexityMultipliers.simple}
              onChange={(e) => updateMultiplier('simple', Number(e.target.value) || 1)}
              className="w-full h-9 px-3 font-mono tabular-nums text-sm font-semibold bg-zinc-900 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
            <div className="text-xs font-semibold text-purple-400 mb-1">
              Multiplicador Medio
            </div>
            <p className="text-[11px] text-zinc-400 mb-2">
              Siluetas con curvas (ej. 1.5×)
            </p>
            <input
              type="number"
              min={0.5}
              max={5}
              step={0.1}
              value={state.complexityMultipliers.medium}
              onChange={(e) => updateMultiplier('medium', Number(e.target.value) || 1)}
              className="w-full h-9 px-3 font-mono tabular-nums text-sm font-semibold bg-zinc-900 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
            <div className="text-xs font-semibold text-red-400 mb-1">
              Multiplicador Con detalle
            </div>
            <p className="text-[11px] text-zinc-400 mb-2">
              Muchos picos y depilado fino (ej. 2.2×)
            </p>
            <input
              type="number"
              min={0.5}
              max={5}
              step={0.1}
              value={state.complexityMultipliers.detailed}
              onChange={(e) => updateMultiplier('detailed', Number(e.target.value) || 1)}
              className="w-full h-9 px-3 font-mono tabular-nums text-sm font-semibold bg-zinc-900 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
