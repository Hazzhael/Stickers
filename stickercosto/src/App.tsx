import React, { useEffect, useRef, useState } from 'react';
import { AppTab, CalculatorState, ComplexityLevel } from './types/calculator';
import {
  CURRENCIES,
  DEFAULT_CALCULATOR_STATE,
  MATERIAL_PRESETS,
} from './data/defaults';
import { Header } from './components/Header';
import { QuoteCalculator } from './components/QuoteCalculator';
import { PricingMatrix } from './components/PricingMatrix';
import { OperatingCostsManager } from './components/OperatingCostsManager';
import { MarginsAndTimesManager } from './components/MarginsAndTimesManager';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  loadLocalSync,
  loadPersistedStateAsync,
  mergeWithDefaults,
  requestPersistentStorage,
  savePersistedState,
} from './utils/storage';
import { Download, RotateCcw, Upload } from 'lucide-react';

export default function App() {
  const [state, setState] = useState<CalculatorState>(loadLocalSync);
  const [activeTab, setActiveTab] = useState<AppTab>('quote');
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hydratedRef = useRef(false);

  // Hydrate from IndexedDB if localStorage was cleared, and request persistent storage
  useEffect(() => {
    let cancelled = false;
    requestPersistentStorage();
    loadPersistedStateAsync().then((dbState) => {
      if (!cancelled && dbState && !localStorage.getItem('stickercosto_state_v1')) {
        setState(dbState);
      }
      hydratedRef.current = true;
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist every change automatically to both localStorage and IndexedDB
  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  const handleApplyMaterialPreset = (presetId: string) => {
    const preset = MATERIAL_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    setState((prev) => ({
      ...prev,
      activePresetId: presetId,
      materials: prev.materials.map((m) => {
        if (m.id === 'mat-vinyl') return { ...m, enabled: preset.materials.vinylEnabled };
        if (m.id === 'mat-paper') return { ...m, enabled: preset.materials.paperEnabled };
        if (m.id === 'mat-laminate') return { ...m, enabled: preset.materials.laminateEnabled };
        return m;
      }),
    }));
  };

  const handleSelectSizeForQuote = (
    widthCm: number,
    heightCm: number,
    complexity: ComplexityLevel
  ) => {
    setState((prev) => ({
      ...prev,
      quote: {
        ...prev.quote,
        widthCm,
        heightCm,
        linkSquare: Math.abs(widthCm - heightCm) < 0.05,
        complexity,
      },
    }));
    setActiveTab('quote');
  };

  const handlePrintTable = () => {
    setActiveTab('matrix');
    setTimeout(() => {
      window.print();
    }, 120);
  };

  const handleResetDefaults = () => {
    setState(DEFAULT_CALCULATOR_STATE);
    setConfirmReset(false);
  };

  const handleExportBackup = () => {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stickercosto-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice('Respaldo descargado');
    setTimeout(() => setBackupNotice(null), 2500);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<CalculatorState>;
        setState(mergeWithDefaults(parsed));
        setBackupNotice('Datos restaurados');
        setTimeout(() => setBackupNotice(null), 2500);
      } catch {
        setBackupNotice('Archivo inválido');
        setTimeout(() => setBackupNotice(null), 2500);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onPrintTable={handlePrintTable}
      />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Workspace Toolbar */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-4 no-print">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label
                htmlFor="currency-select"
                className="text-xs font-semibold text-zinc-400 whitespace-nowrap"
              >
                Moneda
              </label>
              <select
                id="currency-select"
                value={state.currencyCode}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, currencyCode: e.target.value }))
                }
                className="h-9 px-3 text-xs font-medium bg-zinc-950 border border-zinc-700 rounded-lg text-zinc-100 focus:outline-none focus:border-purple-500"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol}) — {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="material-preset-select"
                className="text-xs font-semibold text-zinc-400 whitespace-nowrap"
              >
                Acabado rápido
              </label>
              <select
                id="material-preset-select"
                value={state.activePresetId}
                onChange={(e) => handleApplyMaterialPreset(e.target.value)}
                className="h-9 px-3 text-xs font-medium bg-zinc-950 border border-zinc-700 rounded-lg text-zinc-100 focus:outline-none focus:border-purple-500"
              >
                {MATERIAL_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <PWAInstallButton />

            <button
              type="button"
              onClick={handleExportBackup}
              title="Guardar copia de respaldo en un archivo"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-950 border border-zinc-700 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Respaldo</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Cargar copia de respaldo guardada"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-950 border border-zinc-700 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restaurar</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportBackup}
              className="hidden"
              aria-label="Importar archivo de respaldo JSON"
            />

            {backupNotice && (
              <span className="text-xs font-medium text-purple-400 whitespace-nowrap">
                {backupNotice}
              </span>
            )}

            {confirmReset ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-400">¿Restablecer todo?</span>
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-md hover:bg-red-700 cursor-pointer"
                >
                  Sí, reiniciar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-800 rounded-md hover:bg-zinc-700 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reiniciar</span>
              </button>
            )}
          </div>
        </div>

        {/* Active View */}
        {activeTab === 'quote' && (
          <QuoteCalculator
            state={state}
            onChange={setState}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'matrix' && (
          <PricingMatrix
            state={state}
            onChange={setState}
            onSelectSizeForQuote={handleSelectSizeForQuote}
          />
        )}

        {activeTab === 'costs' && (
          <OperatingCostsManager state={state} onChange={setState} />
        )}

        {activeTab === 'margins' && (
          <MarginsAndTimesManager state={state} onChange={setState} />
        )}
      </main>

      <footer className="border-t border-zinc-800 bg-zinc-950 py-4 px-4 sm:px-6 text-xs text-zinc-500 no-print">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>StickerCosto · App instalable para costos y precios de stickers</span>
          <span>Guardado automático local activo en este dispositivo</span>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
}
