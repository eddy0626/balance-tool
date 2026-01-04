const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods to renderer process
contextBridge.exposeInMainWorld('electron', {
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  getBackendPort: () => ipcRenderer.invoke('get-backend-port'),
  platform: process.platform,
  isElectron: true,
});
