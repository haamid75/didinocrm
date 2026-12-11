const { app, BrowserWindow, Menu, shell, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");
const os = require("os");
const crypto = require("crypto");
const { createSyncServer } = require("./sync-server");

const PORT = 48765;
const pad = (n) => String(n).padStart(2, "0");
const backupDir = () => path.join(app.getPath("documents"), "LightingCRM", "AutoBackup");
let win = null;
let syncKey = "";

/* ---------- پشتیبان خودکار روزانه ---------- */
ipcMain.handle("backup-save", (e, json) => {
  const dir = backupDir();
  fs.mkdirSync(dir, { recursive: true });
  const t = new Date();
  const name = `backup-${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}.json`;
  fs.writeFileSync(path.join(dir, name), json, "utf8");
  const files = fs.readdirSync(dir).filter((f) => /^backup-.*\.json$/.test(f)).sort();
  while (files.length > 30) fs.unlinkSync(path.join(dir, files.shift()));
  return true;
});
ipcMain.handle("backup-folder", () => {
  const dir = backupDir();
  fs.mkdirSync(dir, { recursive: true });
  return dir;
});
ipcMain.handle("backup-open", () => shell.openPath(backupDir()));

/* ---------- همگام‌سازی با گوشی روی شبکهٔ محلی ---------- */
const keyFile = () => path.join(app.getPath("userData"), "sync-key.txt");
function newKey() {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let k = "";
  for (const x of crypto.randomBytes(8)) k += A[x % A.length];
  fs.writeFileSync(keyFile(), k);
  syncKey = k;
  return k;
}
function loadKey() {
  try {
    const k = fs.readFileSync(keyFile(), "utf8").trim();
    if (k.length >= 8) return (syncKey = k);
  } catch (e) {}
  return newKey();
}
function lanAddrs() {
  const out = [];
  Object.values(os.networkInterfaces()).forEach((list) =>
    (list || []).forEach((i) => {
      if (i.family === "IPv4" && !i.internal) out.push(i.address);
    })
  );
  return out;
}
const pending = new Map();
let reqId = 0;
function askRenderer(payload) {
  return new Promise((resolve, reject) => {
    if (!win || win.isDestroyed()) return reject(new Error("برنامهٔ کامپیوتر آماده نیست"));
    const id = ++reqId;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error("timeout"));
    }, 20000);
    pending.set(id, { resolve, reject, timer });
    win.webContents.send("sync-request", { id, payload });
  });
}
ipcMain.on("sync-response", (e, { id, res, error }) => {
  const p = pending.get(id);
  if (!p) return;
  clearTimeout(p.timer);
  pending.delete(id);
  error ? p.reject(new Error(error)) : p.resolve(res);
});
ipcMain.handle("sync-info", () => ({ addrs: lanAddrs(), port: PORT, key: syncKey }));
ipcMain.handle("sync-reset-key", () => newKey());

function createWindow() {
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({
    width: 1320,
    height: 880,
    title: "LightingCRM",
    icon: path.join(__dirname, "build", "icon.png"),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js")
    }
  });
  win.loadFile(path.join(__dirname, "www", "index.html"));
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.whenReady().then(() => {
    loadKey();
    const server = createSyncServer({ getKey: () => syncKey, ask: askRenderer });
    server.on("error", (e) => console.error("sync server:", e.message));
    server.listen(PORT, "0.0.0.0");
    createWindow();
  });
  app.on("window-all-closed", () => app.quit());
}
