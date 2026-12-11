const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("nativeBackup", {
  save: (json) => ipcRenderer.invoke("backup-save", json),
  folder: () => ipcRenderer.invoke("backup-folder"),
  openFolder: () => ipcRenderer.invoke("backup-open")
});

contextBridge.exposeInMainWorld("nativeSync", {
  info: () => ipcRenderer.invoke("sync-info"),
  resetKey: () => ipcRenderer.invoke("sync-reset-key"),
  onRequest: (cb) =>
    ipcRenderer.on("sync-request", (e, msg) => {
      Promise.resolve()
        .then(() => cb(msg.payload))
        .then((res) => ipcRenderer.send("sync-response", { id: msg.id, res }))
        .catch((err) => ipcRenderer.send("sync-response", { id: msg.id, error: String((err && err.message) || err) }));
    })
});
