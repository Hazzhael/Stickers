import React from 'react';
import { SheetConfig, SheetLayoutResult } from '../types/calculator';
import { SHEET_PRESETS } from '../data/defaults';

interface SheetVisualizerProps {
  sheetConfig: SheetConfig;
  stickerWidthCm: number;
  stickerHeightCm: number;
  layout: SheetLayoutResult;
  onUpdateSheetConfig: (patch: Partial<SheetConfig>) => void;
}

export const SheetVisualizer: React.FC<SheetVisualizerProps> = ({
  sheetConfig,
  stickerWidthCm,
  stickerHeightCm,
  layout,
  onUpdateSheetConfig,
}) => {
  const { areaWidthCm, areaHeightCm, shape, manualPerSheetOverride } = sheetConfig;
  const maxSvgW = 240;
  const scale = maxSvgW / Math.max(areaWidthCm, 1);
  const svgH = Math.max(140, Math.min(340, areaHeightCm * scale));
  const finalScale = Math.min(maxSvgW / areaWidthCm, svgH / areaHeightCm);
  const renderW = areaWidthCm * finalScale;
  const renderH = areaHeightCm * finalScale;

  const isManual = manualPerSheetOverride !== null && manualPerSheetOverride > 0;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <h3 className="text-base font-semibold text-zinc-50">
            Distribución en hoja imprimible
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5 tabular-nums">
            Área útil de {areaWidthCm} × {areaHeightCm} cm · Stickers de {stickerWidthCm} ×{' '}
            {stickerHeightCm} cm
          </p>
        </div>

        <div className="text-right">
          <div className="text-2xl font-bold text-purple-400 tabular-nums font-display leading-none">
            {layout.perSheet} pzs
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            {isManual ? 'Conteo manual activo' : 'Pedido mínimo (1 hoja)'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* SVG Sheet Preview */}
        <div className="md:col-span-6 flex flex-col items-center justify-center bg-zinc-950 border border-zinc-800 rounded-lg p-4">
          <svg
            width={renderW}
            height={renderH}
            viewBox={`0 0 ${areaWidthCm} ${areaHeightCm}`}
            className="bg-zinc-900 border border-zinc-700 rounded max-w-full h-auto"
            role="img"
            aria-label={`Vista previa de hoja con ${layout.perSheet} stickers`}
          >
            <rect
              x={0}
              y={0}
              width={areaWidthCm}
              height={areaHeightCm}
              fill="#111114"
              stroke="#27272a"
              strokeWidth={0.12}
            />
            {layout.positions.map((pos, idx) =>
              shape === 'round' ? (
                <ellipse
                  key={idx}
                  cx={pos.x + pos.w / 2}
                  cy={pos.y + pos.h / 2}
                  rx={pos.w / 2}
                  ry={pos.h / 2}
                  fill="rgba(168, 85, 247, 0.22)"
                  stroke="#ef4444"
                  strokeWidth={0.14}
                />
              ) : (
                <rect
                  key={idx}
                  x={pos.x}
                  y={pos.y}
                  width={pos.w}
                  height={pos.h}
                  rx={0.25}
                  fill="rgba(168, 85, 247, 0.22)"
                  stroke="#ef4444"
                  strokeWidth={0.14}
                />
              )
            )}
          </svg>
          <span className="text-[11px] text-zinc-400 mt-2.5 tabular-nums">
            {layout.positions.length} posiciones calculadas ({layout.orientation === 'hex' ? 'acomodo hexagonal' : layout.orientation === 'rotated' ? 'orientación rotada' : 'cuadrícula estándar'})
          </span>
        </div>

        {/* Sheet configuration controls */}
        <div className="md:col-span-6 space-y-4">
          <div>
            <label
              htmlFor="sheet-preset-select"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              Plotter / Tamaño de hoja
            </label>
            <select
              id="sheet-preset-select"
              value={sheetConfig.presetId}
              onChange={(e) => {
                const preset = SHEET_PRESETS.find((p) => p.id === e.target.value);
                if (preset) {
                  onUpdateSheetConfig({
                    presetId: preset.id,
                    areaWidthCm: preset.widthCm,
                    areaHeightCm: preset.heightCm,
                  });
                }
              }}
              className="w-full h-10 px-3 text-sm bg-zinc-950 border border-zinc-700 rounded-lg text-zinc-100 focus:outline-none focus:border-purple-500"
            >
              {SHEET_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.name} ({preset.widthCm} × {preset.heightCm} cm)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="sheet-width-input"
                className="block text-xs font-medium text-zinc-300 mb-1"
              >
                Ancho área (cm)
              </label>
              <input
                id="sheet-width-input"
                type="number"
                min={5}
                max={100}
                step={0.1}
                value={areaWidthCm}
                onChange={(e) =>
                  onUpdateSheetConfig({
                    presetId: 'custom',
                    areaWidthCm: Math.max(5, Number(e.target.value) || 5),
                  })
                }
                className="w-full h-10 px-3 text-sm tabular-nums bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
              />
            </div>
            <div>
              <label
                htmlFor="sheet-height-input"
                className="block text-xs font-medium text-zinc-300 mb-1"
              >
                Alto área (cm)
              </label>
              <input
                id="sheet-height-input"
                type="number"
                min={5}
                max={150}
                step={0.1}
                value={areaHeightCm}
                onChange={(e) =>
                  onUpdateSheetConfig({
                    presetId: 'custom',
                    areaHeightCm: Math.max(5, Number(e.target.value) || 5),
                  })
                }
                className="w-full h-10 px-3 text-sm tabular-nums bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="sheet-gap-input"
                className="block text-xs font-medium text-zinc-300 mb-1"
              >
                Separación corte (cm)
              </label>
              <input
                id="sheet-gap-input"
                type="number"
                min={0}
                max={2}
                step={0.05}
                value={sheetConfig.gapCm}
                onChange={(e) =>
                  onUpdateSheetConfig({
                    gapCm: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full h-10 px-3 text-sm tabular-nums bg-zinc-950 border border-zinc-700 text-zinc-100 rounded-lg focus:outline-none focus:border-purple-500"
              />
            </div>
            <div>
              <label
                htmlFor="manual-override-input"
                className="block text-xs font-medium text-zinc-300 mb-1"
              >
                Piezas manuales (opc.)
              </label>
              <input
                id="manual-override-input"
                type="number"
                min={1}
                placeholder={`Auto (${layout.positions.length})`}
                value={manualPerSheetOverride ?? ''}
                onChange={(e) => {
                  const val = e.target.value.trim();
                  onUpdateSheetConfig({
                    manualPerSheetOverride: val === '' ? null : Math.max(1, parseInt(val, 10) || 1),
                  });
                }}
                className="w-full h-10 px-3 text-sm tabular-nums bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 rounded-lg focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          {isManual && (
            <button
              type="button"
              onClick={() => onUpdateSheetConfig({ manualPerSheetOverride: null })}
              className="text-xs font-medium text-red-400 hover:text-red-300 underline cursor-pointer"
            >
              Volver al cálculo automático ({layout.positions.length} pzs)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
