/**
 * Invisible Mode Functionality for Modern Teleprompter
 * Provides screen share invisibility, always on top, transparency, and presentation mode
 */

(function () {
  "use strict";

  // Current state of features
  let currentState = {
    isInvisible: false,
    isAlwaysOnTop: false,
    opacity: 1.0,
    isFullScreen: false,
    isPresentationMode: false,
  };

  // Initialize features when DOM is ready
  document.addEventListener("DOMContentLoaded", function () {
    initializeInvisibleMode();
    setupEventListeners();
    loadSavedSettings();
  });

  /**
   * Initialize invisible mode
   */
  async function initializeInvisibleMode() {
    try {
      // Check if we're in Electron
      if (typeof window.electronAPI === "undefined") {
        console.log("Invisible mode only available in Electron app");
        hideInvisibleModeControls();
        return;
      }

      // Get current window state
      currentState = await window.electronAPI.getWindowState();
      updateUI();

      console.log("Invisible mode initialized successfully");
    } catch (error) {
      console.error("Error initializing invisible mode:", error);
    }
  }

  /**
   * Set up event listeners for controls
   */
  function setupEventListeners() {
    // Toggle invisible mode
    const invisibleToggle = document.getElementById("invisible_mode");
    if (invisibleToggle) {
      invisibleToggle.addEventListener("change", toggleInvisibleMode);
    }

    // Toggle always on top
    const alwaysOnTopToggle = document.getElementById("always_on_top");
    if (alwaysOnTopToggle) {
      alwaysOnTopToggle.addEventListener("change", toggleAlwaysOnTop);
    }

    // Opacity control
    const opacitySlider = document.getElementById("window_opacity");
    if (opacitySlider) {
      opacitySlider.addEventListener("input", handleOpacityChange);
    }

    // Presentation mode button
    const presentationButton = document.getElementById("presentation_mode");
    if (presentationButton) {
      presentationButton.addEventListener("click", togglePresentationMode);
    }

    // Keyboard shortcuts
    document.addEventListener("keydown", handleKeyboardShortcuts);
  }

  /**
   * Toggle invisible mode
   */
  async function toggleInvisibleMode() {
    try {
      if (typeof window.electronAPI === "undefined") return;

      currentState.isInvisible = await window.electronAPI.toggleInvisibleMode();
      updateUI();
      saveSettings();

      showNotification(
        currentState.isInvisible
          ? "👻 Invisible Mode Activated - You won't appear in screen sharing"
          : "👁️ Invisible Mode Deactivated"
      );
    } catch (error) {
      console.error("Error toggling invisible mode:", error);
    }
  }

  /**
   * Toggle always on top
   */
  async function toggleAlwaysOnTop() {
    try {
      if (typeof window.electronAPI === "undefined") return;

      currentState.isAlwaysOnTop = await window.electronAPI.toggleAlwaysOnTop();
      updateUI();
      saveSettings();

      showNotification(
        currentState.isAlwaysOnTop
          ? "📌 Always On Top Activated"
          : "📌 Always On Top Deactivated"
      );
    } catch (error) {
      console.error("Error toggling always on top:", error);
    }
  }

  /**
   * Handle opacity change
   */
  async function handleOpacityChange(event) {
    try {
      if (typeof window.electronAPI === "undefined") return;

      const opacity = parseFloat(event.target.value) / 100;
      currentState.opacity = await window.electronAPI.setOpacity(opacity);
      updateOpacityLabel();
      saveSettings();
    } catch (error) {
      console.error("Error setting opacity:", error);
    }
  }

  /**
   * Toggle presentation mode
   */
  async function togglePresentationMode() {
    try {
      if (typeof window.electronAPI === "undefined") return;

      currentState.isPresentationMode =
        await window.electronAPI.togglePresentationMode();

      // Update state after change
      setTimeout(async () => {
        currentState = await window.electronAPI.getWindowState();
        updateUI();
        saveSettings();
      }, 100);

      showNotification(
        currentState.isPresentationMode
          ? "🎬 Presentation Mode Activated - Invisible + Always On Top + Full Screen"
          : "🎬 Presentation Mode Deactivated"
      );
    } catch (error) {
      console.error("Error toggling presentation mode:", error);
    }
  }

  /**
   * Handle keyboard shortcuts
   */
  function handleKeyboardShortcuts(event) {
    if (event.ctrlKey) {
      switch (event.key.toLowerCase()) {
        case "i":
          event.preventDefault();
          toggleInvisibleMode();
          break;
        case "t":
          event.preventDefault();
          toggleAlwaysOnTop();
          break;
        case "p":
          event.preventDefault();
          togglePresentationMode();
          break;
      }
    }
  }

  /**
   * Update user interface
   */
  function updateUI() {
    // Update toggles
    const invisibleToggle = document.getElementById("invisible_mode");
    if (invisibleToggle) {
      invisibleToggle.checked = currentState.isInvisible;
    }

    const alwaysOnTopToggle = document.getElementById("always_on_top");
    if (alwaysOnTopToggle) {
      alwaysOnTopToggle.checked = currentState.isAlwaysOnTop;
    }

    // Update opacity slider
    const opacitySlider = document.getElementById("window_opacity");
    if (opacitySlider) {
      opacitySlider.value = Math.round(currentState.opacity * 100);
    }

    // Update presentation button
    const presentationButton = document.getElementById("presentation_mode");
    if (presentationButton) {
      const isPresentationActive =
        currentState.isInvisible && currentState.isAlwaysOnTop;
      presentationButton.classList.toggle("btn-success", isPresentationActive);
      presentationButton.classList.toggle("btn-primary", !isPresentationActive);
      presentationButton.innerHTML = isPresentationActive
        ? '<i class="bi bi-camera-video-fill"></i> 🎬 Presentation Mode (Active)'
        : '<i class="bi bi-camera-video"></i> 🎬 Presentation Mode';
    }

    updateOpacityLabel();
  }

  /**
   * Update opacity label
   */
  function updateOpacityLabel() {
    const opacityLabel = document.getElementById("opacity_value");
    if (opacityLabel) {
      opacityLabel.textContent = `(${Math.round(currentState.opacity * 100)}%)`;
    }
  }

  /**
   * Show notification
   */
  function showNotification(message) {
    // Create notification element
    const notification = document.createElement("div");
    notification.className =
      "alert alert-info alert-dismissible fade show position-fixed";
    notification.style.cssText = `
            top: 20px;
            right: 20px;
            z-index: 9999;
            max-width: 300px;
            font-size: 0.9rem;
        `;
    notification.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

    document.body.appendChild(notification);

    // Auto-remove after 3 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove();
      }
    }, 3000);
  }

  /**
   * Save settings
   */
  function saveSettings() {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(
        "invisibleMode_settings",
        JSON.stringify({
          isInvisible: currentState.isInvisible,
          isAlwaysOnTop: currentState.isAlwaysOnTop,
          opacity: currentState.opacity,
        })
      );
    }
  }

  /**
   * Load saved settings
   */
  function loadSavedSettings() {
    if (typeof localStorage !== "undefined") {
      const saved = localStorage.getItem("invisibleMode_settings");
      if (saved) {
        try {
          const settings = JSON.parse(saved);
          // Apply saved settings if needed
          if (settings.opacity && settings.opacity !== 1.0) {
            handleOpacityChange({ target: { value: settings.opacity * 100 } });
          }
        } catch (error) {
          console.error("Error loading saved settings:", error);
        }
      }
    }
  }

  /**
   * Hide controls if not available
   */
  function hideInvisibleModeControls() {
    const invisibleSection = document.getElementById("flush-6");
    if (invisibleSection) {
      invisibleSection.style.display = "none";
    }
  }

  // Expose functions globally for use from other scripts
  window.InvisibleMode = {
    toggleInvisibleMode,
    toggleAlwaysOnTop,
    togglePresentationMode,
    getCurrentState: () => currentState,
  };
})();
