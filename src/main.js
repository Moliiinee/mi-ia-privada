const { app, BrowserWindow, ipcMain, shell, Menu, Tray, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');
const Store = require('./store');

let mainWindow;
let tray;
const store = new Store();

const GITHUB_USER = 'Molilinee';
const GITHUB_REPO = 'mi-ia-privada';
const RAW_BASE = `https://raw.githubusercontent.com/${GITHUB_USER}/${GITHUB_REPO}/main/src`;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 780,
    minWidth: 800,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 16 },
    backgroundColor: '#0f0f0f',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    show: false
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    // Auto-check for updates on launch (silently)
    setTimeout(() => checkForUpdates(true), 3000);
  });
  mainWindow.on('closed', () => { mainWindow = null; });
}

function createTray() {
  try {
    tray = new Tray(nativeImage.createEmpty());
    const contextMenu = Menu.buildFromTemplate([
      { label: 'Abrir Mi IA Privada', click: () => { if (mainWindow) mainWindow.show(); else createWindow(); } },
      { label: 'Buscar actualizaciones', click: () => checkForUpdates(false) },
      { type: 'separator' },
      { label: 'Salir', click: () => app.quit() }
    ]);
    tray.setToolTip('Mi IA Privada');
    tray.setContextMenu(contextMenu);
    tray.on('click', () => { if (mainWindow) mainWindow.show(); });
  } catch(e) {}
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  const menu = Menu.buildFromTemplate([
    { label: app.name, submenu: [
      { label: 'Acerca de Mi IA Privada', role: 'about' },
      { type: 'separator' },
      { label: 'Preferencias', accelerator: 'Cmd+,', click: () => mainWindow?.webContents.send('open-settings') },
      { label: 'Buscar actualizaciones', click: () => checkForUpdates(false) },
      { type: 'separator' },
      { label: 'Salir', accelerator: 'Cmd+Q', click: () => app.quit() }
    ]},
    { label: 'Editar', submenu: [
      { role: 'undo' }, { role: 'redo' }, { type: 'separator' },
      { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }
    ]},
    { label: 'Ver', submenu: [
      { role: 'reload' }, { role: 'togglefullscreen' }
    ]}
  ]);
  Menu.setApplicationMenu(menu);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
    else mainWindow?.show();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ─── Update System ────────────────────────────────────────────────────────────

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'mi-ia-privada-app' } }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return fetchUrl(res.headers.location).then(resolve).catch(reject);
      }
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

async function checkForUpdates(silent) {
  try {
    const remoteStr = await fetchUrl(`${RAW_BASE}/version.json?t=${Date.now()}`);
    const remote = JSON.parse(remoteStr);
    const localPath = path.join(__dirname, 'version.json');
    const local = JSON.parse(fs.readFileSync(localPath, 'utf8'));

    if (remote.version !== local.version) {
      mainWindow?.webContents.send('update-available', {
        currentVersion: local.version,
        newVersion: remote.version,
        notes: remote.notes || ''
      });
    } else if (!silent) {
      mainWindow?.webContents.send('update-not-available', { version: local.version });
    }
  } catch(e) {
    if (!silent) mainWindow?.webContents.send('update-error', { message: 'No se pudo comprobar. Verifica tu conexión.' });
  }
}

async function doUpdate() {
  try {
    mainWindow?.webContents.send('update-progress', { step: 'Descargando index.html...' });
    const newHtml = await fetchUrl(`${RAW_BASE}/index.html?t=${Date.now()}`);
    
    mainWindow?.webContents.send('update-progress', { step: 'Descargando main.js...' });
    const newMain = await fetchUrl(`${RAW_BASE}/main.js?t=${Date.now()}`);
    
    mainWindow?.webContents.send('update-progress', { step: 'Descargando preload.js...' });
    const newPreload = await fetchUrl(`${RAW_BASE}/preload.js?t=${Date.now()}`);
    
    mainWindow?.webContents.send('update-progress', { step: 'Instalando...' });
    fs.writeFileSync(path.join(__dirname, 'index.html'), newHtml, 'utf8');
    fs.writeFileSync(path.join(__dirname, 'main.js'), newMain, 'utf8');
    fs.writeFileSync(path.join(__dirname, 'preload.js'), newPreload, 'utf8');

    const remoteVersion = await fetchUrl(`${RAW_BASE}/version.json?t=${Date.now()}`);
    fs.writeFileSync(path.join(__dirname, 'version.json'), remoteVersion, 'utf8');

    mainWindow?.webContents.send('update-done');
    setTimeout(() => { app.relaunch(); app.exit(0); }, 1500);
  } catch(e) {
    mainWindow?.webContents.send('update-error', { message: 'Error al instalar: ' + e.message });
  }
}

// ─── IPC Handlers ─────────────────────────────────────────────────────────────

ipcMain.handle('get-config', () => store.get('config', {}));
ipcMain.handle('save-config', (_, c) => { store.set('config', c); return true; });
ipcMain.handle('get-api-key', () => store.get('apiKey', ''));
ipcMain.handle('save-api-key', (_, k) => { store.set('apiKey', k); return true; });
ipcMain.handle('get-history', (_, mode) => store.get(`history_${mode}`, []));
ipcMain.handle('save-history', (_, mode, h) => { store.set(`history_${mode}`, h.slice(-50)); return true; });
ipcMain.handle('clear-history', (_, mode) => { store.delete(`history_${mode}`); return true; });
ipcMain.handle('open-external', (_, url) => { shell.openExternal(url); return true; });
ipcMain.handle('check-updates', () => checkForUpdates(false));
ipcMain.handle('do-update', () => doUpdate());
ipcMain.handle('get-version', () => {
  const v = JSON.parse(fs.readFileSync(path.join(__dirname, 'version.json'), 'utf8'));
  return v.version;
});

ipcMain.handle('save-and-open-web', async (_, html, filename) => {
  const os = require('os');
  const desktop = path.join(os.homedir(), 'Desktop');
  const filePath = path.join(desktop, filename || 'mi-pagina-web.html');
  fs.writeFileSync(filePath, html, 'utf8');
  shell.openPath(filePath);
  return filePath;
});

ipcMain.handle('save-file', async (_, content, filename, ext) => {
  const os = require('os');
  const desktop = path.join(os.homedir(), 'Desktop');
  const filePath = path.join(desktop, `${filename}.${ext}`);
  fs.writeFileSync(filePath, content, 'utf8');
  shell.showItemInFolder(filePath);
  return filePath;
});

ipcMain.handle('call-anthropic', async (_, { apiKey, messages, system }) => {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      system,
      messages
    });
    const options = {
      hostname: 'api.anthropic.com',
      path: '/v1/messages',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Length': Buffer.byteLength(body)
      }
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch(e) { reject(e); } });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
});
