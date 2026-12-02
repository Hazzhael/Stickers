export interface ElectronAPI {
  isElectron: boolean;
  loadState: () => Promise<unknown | null>;
  saveState: (state: unknown) => Promise<boolean>;
  getDataPath: () => Promise<string>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}
