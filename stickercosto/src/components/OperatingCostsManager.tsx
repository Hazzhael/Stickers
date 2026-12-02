import React, { useState } from 'react';
import { CalculatorState, FixedCostItem, MaterialItem, ToolItem } from '../types/calculator';
import {
  calculateCostPerMinute,
  calculateMonthlyFixedTotal,
  calculateToolsCostPerSheet,
  calculateTotalMaterialsPerSheet,
  formatMoney,
  getMaterialItemCostPerSheet,
} from '../utils/calculations';
import { Plus, Trash2 } from 'lucide-react';

interface OperatingCostsManagerProps {
  state: CalculatorState;
  onChange: (updater: (prev: CalculatorState) => CalculatorState) => void;
}

export const OperatingCostsManager: React.FC<OperatingCostsManagerProps> = ({
  state,
  onChange,
}) => {
  const [newMatName, setNewMatName] = useState('');
  const [newMatCost, setNewMatCost] = useState('250');
  const [newMatYield, setNewMatYield] = useState('50');

  const [newFixedName, setNewFixedName] = useState('');
  const [newFixedAmount, setNewFixedAmount] = useState('300');
  const [newFixedPct, setNewFixedPct] = useState('100');

  const [newToolName, setNewToolName] = useState('');
  const [newToolCost, setNewToolCost] = useState('1500');

  const totalMaterialsPerSheet = calculateTotalMaterialsPerSheet(state);
  const totalFixedMonthly = calculateMonthlyFixedTotal(state);
  const costPerMinute = calculateCostPerMinute(state);
  const totalToolsValue = state.tools.reduce((s, t) => s + Math.max(0, t.purchaseCost), 0);
  const toolsPerSheet = calculateToolsCostPerSheet(state);

  const updateMaterial = (id: string, patch: Partial<MaterialItem>) => {
    onChange((prev) => ({
      ...prev,
      materials: prev.materials.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const handleAddMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newMatName.trim();
    if (!name) return;
    const cost = Math.max(0, parseFloat(newMatCost) || 0);
    const yieldSheets = Math.max(1, parseInt(newMatYield, 10) || 1);

    const newItem: MaterialItem = {
      id: `mat-${Date.now()}`,
      name,
      description: 'Insumo personalizado',
      enabled: true,
      pricingMode: 'package',
      packageCost: cost,
      packageYieldSheets: yieldSheets,
      directCostPerSheet: cost / yieldSheets,
    };

    onChange((prev) => ({
      ...prev,
      materials: [...prev.materials, newItem],
    }));
    setNewMatName('');
  };

  const updateFixedCost = (id: string, patch: Partial<FixedCostItem>) => {
    onChange((prev) => ({
      ...prev,
      fixedCosts: prev.fixedCosts.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
  };

  const handleAddFixedCost = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newFixedName.trim();
    if (!name) return;
    const amount = Math.max(0, parseFloat(newFixedAmount) || 0);
    const pct = Math.max(0, Math.min(100, parseFloat(newFixedPct) || 100));

    onChange((prev) => ({
      ...prev,
      fixedCosts: [
        ...prev.fixedCosts,
        {
          id: `fc-${Date.now()}`,
          name,
          monthlyAmount: amount,
          businessPercent: pct,
        },
      ],
    }));
    setNewFixedName('');
  };

  const updateTool = (id: string, patch: Partial<ToolItem>) => {
    onChange((prev) => ({
      ...prev,
      tools: prev.tools.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  };

  const handleAddTool = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newToolName.trim();
    if (!name) return;
    const cost = Math.max(0, parseFloat(newToolCost) || 0);
    onChange((prev) => ({
      ...prev,
      tools: [...prev.tools, { id: `tool-${Date.now()}`, name, purchaseCost: cost }],
    }));
    setNewToolName('');
  };

  return (
    <div className="space-y-8">
      {/* Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <div className="text-xs text-zinc-400">Materiales por hoja</div>
          <div className="text-2xl font-bold text-red-400 font-mono tabular-nums mt-1">
            {formatMoney(totalMaterialsPerSheet, state.currencyCode)}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Incluye insumos activos + empaque
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <div className="text-xs text-zinc-400">Costos fijos al mes</div>
          <div className="text-2xl font-bold text-purple-400 font-mono tabular-nums mt-1">
            {formatMoney(totalFixedMonthly, state.currencyCode)}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1 tabular-nums">
            {formatMoney(costPerMinute, state.currencyCode)} por minuto de trabajo
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <div className="text-xs text-zinc-400">Inversión en equipo</div>
          <div className="text-2xl font-bold text-zinc-50 font-mono tabular-nums mt-1">
            {formatMoney(totalToolsValue, state.currencyCode)}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1 tabular-nums">
            Amortizado a {state.toolsUsefulLifeMonths} meses
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <div className="text-xs text-zinc-400">Desgaste de equipo / hoja</div>
          <div className="text-2xl font-bold text-zinc-50 font-mono tabular-nums mt-1">
            {formatMoney(toolsPerSheet, state.currencyCode)}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1 tabular-nums">
            Con {state.estimatedSheetsPerMonth} hojas/mes estimadas
          </div>
        </div>
      </section>

      {/* SECTION 1: Materials & Packaging */}
      <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-zinc-50">
              1. Materiales por hoja y empaque
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Activa los materiales que usas en cada pedido e ingresa lo que pagaste por paquete o por hoja individual
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-zinc-400">Total materiales / hoja: </span>
            <span className="text-base font-bold font-mono tabular-nums text-red-400">
              {formatMoney(totalMaterialsPerSheet, state.currencyCode)}
            </span>
          </div>
        </div>

        <div className="divide-y divide-zinc-800 border border-zinc-800 rounded-xl overflow-hidden">
          {state.materials.map((mat) => {
            const perSheet = getMaterialItemCostPerSheet(
              mat.pricingMode,
              mat.packageCost,
              mat.packageYieldSheets,
              mat.directCostPerSheet
            );

            return (
              <div
                key={mat.id}
                className={`p-4 transition-colors ${
                  mat.enabled ? 'bg-zinc-900' : 'bg-zinc-950/80 opacity-65'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mat.enabled}
                      onChange={(e) => updateMaterial(mat.id, { enabled: e.target.checked })}
                      className="w-4 h-4 accent-purple-500 rounded cursor-pointer"
                    />
                    <div>
                      <span className="text-sm font-semibold text-zinc-100">
                        {mat.name}
                      </span>
                      <p className="text-xs text-zinc-400">{mat.description}</p>
                    </div>
                  </label>

                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center p-0.5 bg-zinc-950 border border-zinc-800 rounded-md text-xs">
                      <button
                        type="button"
                        onClick={() => updateMaterial(mat.id, { pricingMode: 'package' })}
                        className={`px-2.5 py-1 rounded font-medium cursor-pointer ${
                          mat.pricingMode === 'package'
                            ? 'bg-purple-600 text-white'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        Por paquete
                      </button>
                      <button
                        type="button"
                        onClick={() => updateMaterial(mat.id, { pricingMode: 'perSheet' })}
                        className={`px-2.5 py-1 rounded font-medium cursor-pointer ${
                          mat.pricingMode === 'perSheet'
                            ? 'bg-purple-600 text-white'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        Costo / hoja
                      </button>
                    </div>

                    <div className="text-right min-w-[90px]">
                      <div className="text-sm font-bold font-mono tabular-nums text-zinc-100">
                        {mat.enabled ? formatMoney(perSheet, state.currencyCode) : 'No se usa'}
                      </div>
                      <div className="text-[11px] text-zinc-500">por hoja</div>
                    </div>

                    {!['mat-vinyl', 'mat-paper', 'mat-laminate', 'mat-ink'].includes(mat.id) && (
                      <button
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            materials: prev.materials.filter((m) => m.id !== mat.id),
                          }))
                        }
                        aria-label={`Eliminar ${mat.name}`}
                        className="p-1.5 text-zinc-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {mat.enabled && (
                  <div className="mt-3 pt-3 border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {mat.pricingMode === 'package' ? (
                      <>
                        <div>
                          <label className="block text-xs font-medium text-zinc-400 mb-1">
                            Lo que pagaste por el paquete / juego
                          </label>
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={mat.packageCost}
                            onChange={(e) =>
                              updateMaterial(mat.id, {
                                packageCost: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-400 mb-1">
                            Hojas que rinde
                          </label>
                          <input
                            type="number"
                            min={1}
                            step={1}
                            value={mat.packageYieldSheets}
                            onChange={(e) =>
                              updateMaterial(mat.id, {
                                packageYieldSheets: Math.max(1, Number(e.target.value) || 1),
                              })
                            }
                            className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
                          />
                        </div>
                      </>
                    ) : (
                      <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1">
                          Costo directo por 1 hoja
                        </label>
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={mat.directCostPerSheet}
                          onChange={(e) =>
                            updateMaterial(mat.id, {
                              directCostPerSheet: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Packaging Row */}
          <div className="p-4 bg-zinc-900">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-zinc-100">
                  Empaque por hoja
                </div>
                <p className="text-xs text-zinc-400">
                  Bolsitas de celofán, sobre, tarjeta de agradecimiento, etiqueta o cinta (pon 0 si no lo incluyes)
                </p>
              </div>
              <div className="w-40">
                <input
                  type="number"
                  aria-label="Costo de empaque por hoja"
                  min={0}
                  step="any"
                  value={state.packagingCostPerSheet}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      packagingCostPerSheet: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="w-full h-10 px-3 text-right text-sm font-mono tabular-nums bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Add Custom Material */}
        <form
          onSubmit={handleAddMaterial}
          className="pt-2 flex flex-wrap items-end gap-3"
        >
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="new-mat-name" className="block text-xs font-medium text-zinc-300 mb-1">
              Agregar material o insumo extra
            </label>
            <input
              id="new-mat-name"
              type="text"
              placeholder="Ej. Vinil holográfico, spray protector..."
              value={newMatName}
              onChange={(e) => setNewMatName(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 rounded-lg focus:outline-none focus:border-purple-500"
            />
          </div>
          <div className="w-32">
            <label htmlFor="new-mat-cost" className="block text-xs font-medium text-zinc-300 mb-1">
              Costo paquete
            </label>
            <input
              id="new-mat-cost"
              type="number"
              min={0}
              step="any"
              value={newMatCost}
              onChange={(e) => setNewMatCost(e.target.value)}
              className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
            />
          </div>
          <div className="w-28">
            <label htmlFor="new-mat-yield" className="block text-xs font-medium text-zinc-300 mb-1">
              Hojas
            </label>
            <input
              id="new-mat-yield"
              type="number"
              min={1}
              value={newMatYield}
              onChange={(e) => setNewMatYield(e.target.value)}
              className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Agregar material</span>
          </button>
        </form>
      </section>

      {/* SECTION 2: Monthly Fixed Costs & Working Hours */}
      <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-zinc-50">
              2. Costos fijos mensuales y tu sueldo
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Todo lo que pagas cada mes vendas o no. Si trabajas desde casa, pon el % que corresponde a tu negocio.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div>
              <label htmlFor="work-hours" className="block text-[11px] font-medium text-zinc-400 mb-1">
                Horas que trabajas al mes
              </label>
              <input
                id="work-hours"
                type="number"
                min={1}
                max={744}
                value={state.workingHoursPerMonth}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    workingHoursPerMonth: Math.max(1, Number(e.target.value) || 1),
                  }))
                }
                className="w-28 h-9 px-3 text-sm font-mono tabular-nums font-semibold bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
              />
            </div>
            <div className="text-right">
              <div className="text-[11px] text-zinc-400">Minutos al mes</div>
              <div className="text-sm font-bold font-mono tabular-nums text-zinc-100 mt-1">
                {(state.workingHoursPerMonth * 60).toLocaleString('es-MX')} min
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto border border-zinc-800 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-950 border-b border-zinc-800 text-xs font-semibold text-zinc-400">
                <th className="py-2.5 px-4">Concepto</th>
                <th className="py-2.5 px-4 text-right">Pago al mes</th>
                <th className="py-2.5 px-4 text-right">% Negocio</th>
                <th className="py-2.5 px-4 text-right">Le toca</th>
                <th className="py-2.5 px-4 text-right">Quitar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80 text-sm">
              {state.fixedCosts.map((fc) => {
                const allocated = fc.monthlyAmount * (fc.businessPercent / 100);
                return (
                  <tr key={fc.id} className="hover:bg-zinc-800/40">
                    <td className="py-2.5 px-4">
                      <input
                        type="text"
                        aria-label="Nombre del gasto fijo"
                        value={fc.name}
                        onChange={(e) => updateFixedCost(fc.id, { name: e.target.value })}
                        className="w-full bg-transparent text-sm font-medium text-zinc-100 focus:outline-none focus:underline"
                      />
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <input
                        type="number"
                        aria-label={`Monto mensual de ${fc.name}`}
                        min={0}
                        step="any"
                        value={fc.monthlyAmount}
                        onChange={(e) =>
                          updateFixedCost(fc.id, {
                            monthlyAmount: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-28 h-9 px-2.5 text-right font-mono tabular-nums text-sm bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-md focus:outline-none focus:border-purple-500"
                      />
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <input
                          type="number"
                          aria-label={`Porcentaje asignado de ${fc.name}`}
                          min={0}
                          max={100}
                          value={fc.businessPercent}
                          onChange={(e) =>
                            updateFixedCost(fc.id, {
                              businessPercent: Math.max(
                                0,
                                Math.min(100, Number(e.target.value) || 0)
                              ),
                            })
                          }
                          className="w-20 h-9 px-2.5 text-right font-mono tabular-nums text-sm bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-md focus:outline-none focus:border-purple-500"
                        />
                        <span className="text-xs text-zinc-400">%</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-zinc-100">
                      {formatMoney(allocated, state.currencyCode)}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            fixedCosts: prev.fixedCosts.filter((item) => item.id !== fc.id),
                          }))
                        }
                        aria-label={`Eliminar ${fc.name}`}
                        className="p-1.5 text-zinc-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-zinc-950 border-t border-zinc-800 font-semibold text-sm">
                <td className="py-3 px-4 text-zinc-100">Total de tus costos fijos mensuales</td>
                <td colSpan={2} className="py-3 px-4 text-right text-xs text-zinc-400 font-normal">
                  Equivale a {formatMoney(costPerMinute, state.currencyCode)} / min
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-purple-400 font-bold">
                  {formatMoney(totalFixedMonthly, state.currencyCode)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Add Fixed Cost */}
        <form onSubmit={handleAddFixedCost} className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="new-fc-name" className="block text-xs font-medium text-zinc-300 mb-1">
              Agregar costo fijo mensual
            </label>
            <input
              id="new-fc-name"
              type="text"
              placeholder="Ej. Limpieza, agua, plan celular, contador..."
              value={newFixedName}
              onChange={(e) => setNewFixedName(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 rounded-lg focus:outline-none focus:border-purple-500"
            />
          </div>
          <div className="w-32">
            <label htmlFor="new-fc-amount" className="block text-xs font-medium text-zinc-300 mb-1">
              Pago mensual
            </label>
            <input
              id="new-fc-amount"
              type="number"
              min={0}
              step="any"
              value={newFixedAmount}
              onChange={(e) => setNewFixedAmount(e.target.value)}
              className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
            />
          </div>
          <div className="w-28">
            <label htmlFor="new-fc-pct" className="block text-xs font-medium text-zinc-300 mb-1">
              % Negocio
            </label>
            <input
              id="new-fc-pct"
              type="number"
              min={0}
              max={100}
              value={newFixedPct}
              onChange={(e) => setNewFixedPct(e.target.value)}
              className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Agregar gasto</span>
          </button>
        </form>
      </section>

      {/* SECTION 3: Tools & Depreciation */}
      <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-zinc-50">
              3. Herramientas y recuperación de equipo
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Pon solo lo que usas para stickers y en cuántos meses quieres recuperar la inversión
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label htmlFor="useful-life" className="block text-[11px] font-medium text-zinc-400 mb-1">
                Meses de vida útil
              </label>
              <input
                id="useful-life"
                type="number"
                min={1}
                max={120}
                value={state.toolsUsefulLifeMonths}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    toolsUsefulLifeMonths: Math.max(1, Number(e.target.value) || 1),
                  }))
                }
                className="w-24 h-9 px-3 text-sm font-mono tabular-nums font-semibold bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
              />
            </div>
            <div>
              <label htmlFor="sheets-per-month" className="block text-[11px] font-medium text-zinc-400 mb-1">
                Hojas que produces / mes
              </label>
              <input
                id="sheets-per-month"
                type="number"
                min={1}
                max={50000}
                value={state.estimatedSheetsPerMonth}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    estimatedSheetsPerMonth: Math.max(1, Number(e.target.value) || 1),
                  }))
                }
                className="w-28 h-9 px-3 text-sm font-mono tabular-nums font-semibold bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {state.tools.map((tool) => (
            <div
              key={tool.id}
              className="flex items-center justify-between gap-3 p-3.5 bg-zinc-950 border border-zinc-800 rounded-lg"
            >
              <input
                type="text"
                aria-label="Nombre de herramienta"
                value={tool.name}
                onChange={(e) => updateTool(tool.id, { name: e.target.value })}
                className="flex-1 min-w-0 text-sm font-medium text-zinc-100 bg-transparent focus:outline-none focus:underline"
              />
              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="number"
                  aria-label={`Costo de ${tool.name}`}
                  min={0}
                  step="any"
                  value={tool.purchaseCost}
                  onChange={(e) =>
                    updateTool(tool.id, {
                      purchaseCost: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-28 h-9 px-2.5 text-right font-mono tabular-nums text-sm bg-zinc-900 border border-zinc-700 text-zinc-100 rounded-md focus:outline-none focus:border-purple-500"
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      tools: prev.tools.filter((t) => t.id !== tool.id),
                    }))
                  }
                  aria-label={`Eliminar ${tool.name}`}
                  className="p-1.5 text-zinc-500 hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add Tool */}
        <form onSubmit={handleAddTool} className="flex flex-wrap items-end gap-3 pt-1">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="new-tool-name" className="block text-xs font-medium text-zinc-300 mb-1">
              Agregar herramienta o equipo
            </label>
            <input
              id="new-tool-name"
              type="text"
              placeholder="Ej. Guillotina, mesa de luz, computadora..."
              value={newToolName}
              onChange={(e) => setNewToolName(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 rounded-lg focus:outline-none focus:border-purple-500"
            />
          </div>
          <div className="w-36">
            <label htmlFor="new-tool-cost" className="block text-xs font-medium text-zinc-300 mb-1">
              Lo que te costó
            </label>
            <input
              id="new-tool-cost"
              type="number"
              min={0}
              step="any"
              value={newToolCost}
              onChange={(e) => setNewToolCost(e.target.value)}
              className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Agregar equipo</span>
          </button>
        </form>
      </section>
    </div>
  );
};
