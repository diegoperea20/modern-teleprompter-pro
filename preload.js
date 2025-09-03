const { contextBridge, ipcRenderer } = require("electron");

// Expose secure APIs to the rendered context
contextBridge.exposeInMainWorld("electronAPI", {
  // Functions to interact with the main process if needed
  platform: process.platform,

  // Function to notify the main process about changes
  notifyChange: (data) => {
    // Placeholder for future features
    console.log("Data updated:", data);
  },

  // APIs for invisible mode and advanced features
  toggleInvisibleMode: () => ipcRenderer.invoke("toggle-invisible-mode"),
  toggleAlwaysOnTop: () => ipcRenderer.invoke("toggle-always-on-top"),
  setOpacity: (opacity) => ipcRenderer.invoke("set-opacity", opacity),
  toggleFullscreen: () => ipcRenderer.invoke("toggle-fullscreen"),
  togglePresentationMode: () => ipcRenderer.invoke("toggle-presentation-mode"),
  getWindowState: () => ipcRenderer.invoke("get-window-state"),
});

// Utility functions for the desktop application
contextBridge.exposeInMainWorld("desktopUtils", {
  // Check if we're in Electron
  isElectron: true,

  // Function to get system information
  getSystemInfo: () => {
    return {
      platform: process.platform,
      arch: process.arch,
      version: process.versions.electron,
    };
  },
});
