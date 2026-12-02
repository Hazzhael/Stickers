import React from 'react';
import { AppTab } from '../types/calculator';
import { Printer } from 'lucide-react';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onPrintTable: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'quote', label: 'Cotizador' },
  { id: 'matrix', label: 'Tabla de Precios' },
  { id: 'costs', label: 'Costos Operativos' },
  { id: 'margins', label: 'Márgenes y Tiempos' },
];

export const Header: React.FC<HeaderProps> = ({ activeTab, onSelectTab, onPrintTable }) => {
  return (
    <header className="bg-zinc-950/95 backdrop-blur-xs border-b border-zinc-800 sticky top-0 z-30">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectTab('quote')}
          className="text-lg font-bold tracking-tight text-zinc-50 font-display whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-500 rounded"
        >
          StickerCosto
        </button>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-purple-500 ${
                  isActive
                    ? 'text-purple-400'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-red-600"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrintTable}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Imprimir Tabla</span>
          </button>
        </div>
      </div>

      {/* Mobile navigation row */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden flex items-center gap-1 px-4 py-2 border-t border-zinc-800 overflow-x-auto bg-zinc-900"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-purple-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
