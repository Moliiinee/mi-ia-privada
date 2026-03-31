const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (c) => ipcRenderer.invoke('save-config', c),
  getApiKey: () => ipcRenderer.invoke('get-api-key'),
  saveApiKey: (k) => ipcRenderer.invoke('save-api-key', k),
  getHistory: (mode) => ipcRenderer.invoke('get-history', mode),
  saveHistory: (mode, h) => ipcRenderer.invoke('save-history', mode, h),
  clearHistory: (mode) => ipcRenderer.invoke('clear-history', mode),
  callAnthropic: (p) => ipcRenderer.invoke('call-anthropic', p),
  saveAndOpenWeb: (html, f) => ipcRenderer.invoke('save-and-open-web', html, f),
  saveFile: (c, f, e) => ipcRenderer.invoke('save-file', c, f, e),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  checkUpdates: () => ipcRenderer.invoke('check-updates'),
  doUpdate: () => ipcRenderer.invoke('do-update'),
  getVersion: () => ipcRenderer.invoke('get-version'),
  onOpenSettings: (cb) => ipcRenderer.on('open-settings', cb),
  onUpdateAvailable: (cb) => ipcRenderer.on('update-available', (_, d) => cb(d)),
  onUpdateNotAvailable: (cb) => ipcRenderer.on('update-not-available', (_, d) => cb(d)),
  onUpdateProgress: (cb) => ipcRenderer.on('update-progress', (_, d) => cb(d)),
  onUpdateDone: (cb) => ipcRenderer.on('update-done', cb),
  onUpdateError: (cb) => ipcRenderer.on('update-error', (_, d) => cb(d))
});
