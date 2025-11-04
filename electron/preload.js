// electron/preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  search: (q) => ipcRenderer.invoke('search', q),
  generateSummary: (r) => ipcRenderer.invoke('generate-summary', r),
  openExternal: (url, query) => ipcRenderer.invoke('open-external', { url, query }),
  getHistory: () => ipcRenderer.invoke('get-history'),
});
