const { app, BrowserWindow, Menu, ipcMain, shell } = require("electron");
const path = require("path");
const { exec } = require("child_process");

// Development configuration
const isDev = process.env.NODE_ENV === "development";

let mainWindow;
let isInvisibleMode = false;
let isAlwaysOnTop = false;
let currentOpacity = 1.0;

function createWindow() {
  // Create the main browser window
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      webSecurity: true,
      preload: path.join(__dirname, "preload.js"),
    },
    icon: path.join(__dirname, "img/icon/icon.png"),
    show: false,
    titleBarStyle: "default",
    frame: true,
    transparent: false,
    alwaysOnTop: false,
    skipTaskbar: false,
    autoHideMenuBar: true,
  });

  // Load the index.html file
  mainWindow.loadFile("index.html");

  // Show window when ready
  mainWindow.once("ready-to-show", () => {
    mainWindow.show();

    // Open DevTools only in development
    if (isDev) {
      mainWindow.webContents.openDevTools();
    }
  });

  // Set up the application menu
  // createMenu();

  // Handle window closing
  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  // Prevent navigation to external URLs
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  // Set up IPC handlers for invisible features
  setupInvisibleModeHandlers();

  // Remove application menu completely
  Menu.setApplicationMenu(null);
}

// Function to apply invisibility on Windows
function applyWindowsInvisibility() {
  if (process.platform === "win32" && mainWindow) {
    try {
      // Main method: use setContentProtection
      mainWindow.setContentProtection(true);

      // Backup method: PowerShell with SetWindowDisplayAffinity
      const hwnd = mainWindow.getNativeWindowHandle().readBigUInt64LE();
      const powershellCommand = `
        Add-Type -TypeDefinition '
        using System;
        using System.Runtime.InteropServices;
        public class Win32 {
          [DllImport("user32.dll")]
          public static extern bool SetWindowDisplayAffinity(IntPtr hwnd, uint dwAffinity);
        }'
        [Win32]::SetWindowDisplayAffinity([IntPtr]${hwnd}, 0x00000011)
      `;

      exec(`powershell -Command "${powershellCommand}"`, (error) => {
        if (error) {
          console.log("PowerShell method failed, using primary method only");
        } else {
          console.log("Windows invisibility applied successfully");
        }
      });
    } catch (error) {
      console.error("Error applying Windows invisibility:", error);
    }
  }
}

// Function to remove invisibility on Windows
function removeWindowsInvisibility() {
  if (process.platform === "win32" && mainWindow) {
    try {
      mainWindow.setContentProtection(false);

      const hwnd = mainWindow.getNativeWindowHandle().readBigUInt64LE();
      const powershellCommand = `
        Add-Type -TypeDefinition '
        using System;
        using System.Runtime.InteropServices;
        public class Win32 {
          [DllImport("user32.dll")]
          public static extern bool SetWindowDisplayAffinity(IntPtr hwnd, uint dwAffinity);
        }'
        [Win32]::SetWindowDisplayAffinity([IntPtr]${hwnd}, 0x00000000)
      `;

      exec(`powershell -Command "${powershellCommand}"`, (error) => {
        if (!error) {
          console.log("Windows invisibility removed successfully");
        }
      });
    } catch (error) {
      console.error("Error removing Windows invisibility:", error);
    }
  }
}

// Set up IPC handlers for invisible features
function setupInvisibleModeHandlers() {
  // Toggle invisible mode
  ipcMain.handle("toggle-invisible-mode", () => {
    isInvisibleMode = !isInvisibleMode;

    if (isInvisibleMode) {
      if (process.platform === "win32") {
        applyWindowsInvisibility();
      } else if (process.platform === "darwin") {
        // macOS: use high level to minimize visibility
        mainWindow.setWindowLevel("screen-saver");
      } else if (process.platform === "linux") {
        // Linux: use skip taskbar
        mainWindow.setSkipTaskbar(true);
      }
    } else {
      if (process.platform === "win32") {
        removeWindowsInvisibility();
      } else if (process.platform === "darwin") {
        mainWindow.setWindowLevel("normal");
      } else if (process.platform === "linux") {
        mainWindow.setSkipTaskbar(false);
      }
    }

    return isInvisibleMode;
  });

  // Toggle always on top
  ipcMain.handle("toggle-always-on-top", () => {
    isAlwaysOnTop = !isAlwaysOnTop;
    mainWindow.setAlwaysOnTop(isAlwaysOnTop);
    return isAlwaysOnTop;
  });

  // Set transparency
  ipcMain.handle("set-opacity", (event, opacity) => {
    currentOpacity = Math.max(0.1, Math.min(1.0, opacity));
    mainWindow.setOpacity(currentOpacity);
    return currentOpacity;
  });

  // Toggle full screen
  ipcMain.handle("toggle-fullscreen", () => {
    const isFullScreen = mainWindow.isFullScreen();
    mainWindow.setFullScreen(!isFullScreen);
    return !isFullScreen;
  });

  // Get current state
  ipcMain.handle("get-window-state", () => {
    return {
      isInvisible: isInvisibleMode,
      isAlwaysOnTop: isAlwaysOnTop,
      opacity: currentOpacity,
      isFullScreen: mainWindow.isFullScreen(),
    };
  });

  // Presentation mode (combines several features)
  ipcMain.handle("toggle-presentation-mode", () => {
    const isPresentationMode = isInvisibleMode && isAlwaysOnTop;

    if (!isPresentationMode) {
      // Activate presentation mode
      isInvisibleMode = true;
      isAlwaysOnTop = true;

      if (process.platform === "win32") {
        applyWindowsInvisibility();
      }
      mainWindow.setAlwaysOnTop(true);
      mainWindow.setFullScreen(true);
    } else {
      // Deactivate presentation mode
      isInvisibleMode = false;
      isAlwaysOnTop = false;

      if (process.platform === "win32") {
        removeWindowsInvisibility();
      }
      mainWindow.setAlwaysOnTop(false);
      mainWindow.setFullScreen(false);
    }

    return !isPresentationMode;
  });
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
app.whenReady().then(createWindow);

// Quit when all windows are closed.
app.on("window-all-closed", () => {
  // On macOS it is common for applications and their menu bar
  // to stay active until the user quits explicitly with Cmd + Q
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  // On macOS it is common to recreate a window in the application when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// In this file you can include the rest of your application's main process specific code.
// You can also put them in separate files and require them here.
