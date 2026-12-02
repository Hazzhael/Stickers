import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download, Smartphone, X } from 'lucide-react';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  const isElectron = typeof window !== 'undefined' && !!window.electronAPI?.isElectron;

  if (isInstalled || isElectron) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        {isIOS ? (
          <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
        )}
        <span>Instalar App</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <div className="w-full max-w-md rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="pwa-install-title" className="text-base font-bold text-zinc-50">
                  Crear instalador .EXE de escritorio
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  El proyecto ya incluye Electron listo para compilar en Windows sin usar navegador ni localhost.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Cerrar instrucciones de instalación"
                className="p-1 text-zinc-400 hover:text-zinc-100 rounded cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2 text-xs text-zinc-300 list-decimal list-inside leading-relaxed">
                <li>
                  Toca el botón <strong className="text-zinc-100">Compartir</strong> en la barra inferior de Safari.
                </li>
                <li>
                  Desliza hacia abajo y selecciona{' '}
                  <strong className="text-zinc-100">Agregar a pantalla de inicio</strong>.
                </li>
              </ol>
            ) : (
              <ol className="space-y-2 text-xs text-zinc-300 list-decimal list-inside leading-relaxed">
                <li>
                  Descarga el proyecto desde el botón <strong className="text-zinc-100">Descargar proyecto</strong> de AI Studio (arriba en la barra del editor).
                </li>
                <li>
                  Descomprime la carpeta en tu PC con Windows (con <strong className="text-zinc-100">Node.js</strong> instalado).
                </li>
                <li>
                  Haz doble clic en <strong className="text-purple-400">Construir-Instalador-EXE.bat</strong>.
                </li>
                <li>
                  Se creará el instalador <strong className="text-red-400">StickerCosto Setup 1.0.0.exe</strong> dentro de la carpeta <code className="text-zinc-200">release</code>.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
