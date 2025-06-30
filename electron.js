const { app, BrowserWindow } = require("electron");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  // Load the Vite-built app
  if (app.isPackaged) {
    win.loadURL("https://el-doc-dashboard-eta.vercel.app");
  } else {
    win.loadURL("http://localhost:5173"); // Vite dev server port
  }
}

app.whenReady().then(createWindow);
