// electron/main.js
const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const path = require('path');
const { searchWeb } = require('./services/searchService');
const { summarizeResults } = require('./services/aiService');
const { addSearch, addClick, getHistory } = require('./database');
require('dotenv').config();

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      webviewTag: true,
    },
  });

  mainWindow.loadURL('http://localhost:5173');
  mainWindow.webContents.openDevTools();

  // Right-click context menu
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'History',
      click: () => openHistoryWindow(),
    },
  ]);

  mainWindow.webContents.on('context-menu', (e) => {
    e.preventDefault();
    contextMenu.popup({ window: mainWindow });
  });
}

// Open a new window to show history
function openHistoryWindow() {
  const historyWindow = new BrowserWindow({
    width: 800,
    height: 600,
    title: 'Search History',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
    },
  });

  historyWindow.loadFile(path.join(__dirname, 'history.html'));
}

// IPC: search + AI summary
ipcMain.handle('search', async (_, query) => {
  console.log('🔍 IPC: search triggered for', query);
  addSearch(query);
  return await searchWeb(query);
});

ipcMain.handle('generate-summary', async (_, results) => {
  console.log('🧠 IPC: summary triggered');
  return await summarizeResults(results, { fromSnippets: true });
});

// electron/main.js
ipcMain.handle('open-external', async (_, { url, query }) => {
  try {
    await shell.openExternal(url);
    if (url) {
      const { addClick } = require('./database');
      addClick(url, query || ''); // ✅ store both
    }
    return { ok: true };
  } catch (e) {
    console.error('open-external error:', e);
    return { ok: false, error: e.message };
  }
});


// Fetch all history data for the history window
ipcMain.handle('get-history', async () => {
  return new Promise((resolve, reject) => {
    getHistory((err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
});

app.whenReady().then(createWindow);
