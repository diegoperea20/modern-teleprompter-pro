/**
 * Custom Color Picker Functionality
 * Handles the custom color selection interface
 */

(function () {
  "use strict";

  // Global variables for current colors
  let currentTextColor = "#ffffff";
  let currentBackgroundColor = "#000000";

  // Initialize when DOM is ready
  document.addEventListener("DOMContentLoaded", function () {
    initializeColorPickers();
    loadSavedColors();
  });

  /**
   * Initialize color pickers
   */
  function initializeColorPickers() {
    // Close palettes when clicking outside
    document.addEventListener("click", function (event) {
      const textPalette = document.getElementById("text-color-palette");
      const backgroundPalette = document.getElementById(
        "background-color-palette"
      );
      const textContainer = document.getElementById(
        "text-color-picker-container"
      );
      const backgroundContainer = document.getElementById(
        "background-color-picker-container"
      );

      if (textPalette && !textContainer.contains(event.target)) {
        textPalette.style.display = "none";
      }

      if (backgroundPalette && !backgroundContainer.contains(event.target)) {
        backgroundPalette.style.display = "none";
      }
    });

    // Apply initial colors
    updateTextColor(currentTextColor);
    updateBackgroundColor(currentBackgroundColor);
  }

  /**
   * Toggle color palette
   */
  window.toggleColorPalette = function (type) {
    const palette = document.getElementById(`${type}-color-palette`);
    if (palette) {
      const isVisible = palette.style.display !== "none";

      // Close all palettes first
      closeAllPalettes();

      // Open the requested palette if it wasn't visible
      if (!isVisible) {
        palette.style.display = "block";
      }
    }
  };

  /**
   * Select a custom color
   */
  window.selectCustomColor = function (color, type) {
    if (type === "text") {
      currentTextColor = color;
      updateTextColor(color);
    } else if (type === "background") {
      currentBackgroundColor = color;
      updateBackgroundColor(color);
    }

    // Close the palette
    closeColorPalette(type);

    // Save configuration
    saveColors();
  };

  /**
   * Close specific palette
   */
  window.closeColorPalette = function (type) {
    const palette = document.getElementById(`${type}-color-palette`);
    if (palette) {
      palette.style.display = "none";
    }
  };

  /**
   * Close all palettes
   */
  function closeAllPalettes() {
    const palettes = document.querySelectorAll(".color-palette");
    palettes.forEach((palette) => {
      palette.style.display = "none";
    });
  }

  /**
   * Update text color
   */
  function updateTextColor(color) {
    currentTextColor = color;

    // Update the display box
    const displayBox = document.getElementById("text-color-display");
    if (displayBox) {
      displayBox.style.background = color;
    }

    // Apply to teleprompter
    const teleprompter = document.getElementById("teleprompter");
    if (teleprompter) {
      teleprompter.style.color = color;
    }

    // Update hidden input if exists (for compatibility)
    const hiddenInput = document.getElementById("text_color_picker");
    if (hiddenInput) {
      hiddenInput.value = color;
    }

    // Trigger change event for compatibility with existing script
    if (typeof textColor === "function") {
      textColor(true);
    }
  }

  /**
   * Update background color
   */
  function updateBackgroundColor(color) {
    currentBackgroundColor = color;

    // Update the display box
    const displayBox = document.getElementById("background-color-display");
    if (displayBox) {
      displayBox.style.background = color;
    }

    // Apply to teleprompter
    const teleprompter = document.getElementById("teleprompter");
    if (teleprompter) {
      teleprompter.style.backgroundColor = color;
    }

    // Update hidden input if exists (for compatibility)
    const hiddenInput = document.getElementById("background_color_picker");
    if (hiddenInput) {
      hiddenInput.value = color;
    }

    // Trigger change event for compatibility with existing script
    if (typeof backgroundColor === "function") {
      backgroundColor(true);
    }
  }

  /**
   * Save colors to localStorage
   */
  function saveColors() {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("teleprompter_text_color", currentTextColor);
      localStorage.setItem(
        "teleprompter_background_color",
        currentBackgroundColor
      );
    }

    // Also use the config system if it exists
    if (typeof config !== "undefined" && config.set) {
      config.set("teleprompter_text_color", currentTextColor);
      config.set("teleprompter_background_color", currentBackgroundColor);
    }
  }

  /**
   * Load saved colors
   */
  function loadSavedColors() {
    let savedTextColor = currentTextColor;
    let savedBackgroundColor = currentBackgroundColor;

    // Try to load from localStorage
    if (typeof localStorage !== "undefined") {
      savedTextColor =
        localStorage.getItem("teleprompter_text_color") || currentTextColor;
      savedBackgroundColor =
        localStorage.getItem("teleprompter_background_color") ||
        currentBackgroundColor;
    }

    // Also try from the config system if it exists
    if (typeof config !== "undefined" && config.get) {
      savedTextColor = config.get("teleprompter_text_color") || savedTextColor;
      savedBackgroundColor =
        config.get("teleprompter_background_color") || savedBackgroundColor;
    }

    // Apply loaded colors
    updateTextColor(savedTextColor);
    updateBackgroundColor(savedBackgroundColor);
  }

  /**
   * Get current text color
   */
  window.getCurrentTextColor = function () {
    return currentTextColor;
  };

  /**
   * Get current background color
   */
  window.getCurrentBackgroundColor = function () {
    return currentBackgroundColor;
  };

  /**
   * Set text color programmatically
   */
  window.setTextColor = function (color) {
    updateTextColor(color);
    saveColors();
  };

  /**
   * Set background color programmatically
   */
  window.setBackgroundColor = function (color) {
    updateBackgroundColor(color);
    saveColors();
  };

  // Expose functions globally for compatibility
  window.ColorPicker = {
    togglePalette: window.toggleColorPalette,
    selectColor: window.selectCustomColor,
    closePalette: window.closeColorPalette,
    getCurrentTextColor: window.getCurrentTextColor,
    getCurrentBackgroundColor: window.getCurrentBackgroundColor,
    setTextColor: window.setTextColor,
    setBackgroundColor: window.setBackgroundColor,
  };
})();
