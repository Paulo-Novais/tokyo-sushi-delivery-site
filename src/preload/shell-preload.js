"use strict";

const { contextBridge, ipcRenderer } = require("electron");

// Ponte entre a interface do app (src/renderer) e o processo principal.
contextBridge.exposeInMainWorld("pdv", {
  getState: () => ipcRenderer.invoke("pdv:get-state"),
  login: (form) => ipcRenderer.invoke("pdv:login", form),
  logout: () => ipcRenderer.invoke("pdv:logout"),
  open: (moduleId, routeId) => ipcRenderer.invoke("pdv:open", { moduleId, routeId }),
  reload: () => ipcRenderer.invoke("pdv:reload"),
  setTheme: (theme) => ipcRenderer.invoke("pdv:set-theme", { theme }),
  updateNow: () => ipcRenderer.invoke("pdv:update-now"),
  updateLater: () => ipcRenderer.invoke("pdv:update-later"),
  updateCheck: () => ipcRenderer.invoke("pdv:update-check"),
  retry: () => ipcRenderer.invoke("pdv:retry"),
  listCatalog: () => ipcRenderer.invoke("pdv:catalog:list"),
  setAvailability: (itemId, state) => ipcRenderer.invoke("pdv:catalog:set", { itemId, state }),
  setStageBounds: (rect) => ipcRenderer.send("pdv:stage-bounds", rect),
  onState: (callback) => {
    const listener = (_event, state) => callback(state);
    ipcRenderer.on("pdv:state", listener);
    return () => ipcRenderer.removeListener("pdv:state", listener);
  },
});
