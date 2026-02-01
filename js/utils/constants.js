/**
 * CONSTANTS.JS
 * 
 * Centralized configuration for the Cube for Kids application.
 * All colors, sizes, animation timings, and default values are defined here.
 * This makes it easy to adjust the appearance and behavior without changing other files.
 * 
 * Educational Focus: Friendly colors, large text sizes, and clear organization
 */

// ============================================================================
// COLORS - Friendly palette suitable for grade 5 students
// ============================================================================

const COLORS = {
  // Canvas drawing colors
  BOX_FACE_DEFAULT: '#87CEEB',    // Light blue (default face color)
  BOX_EDGE: '#333333',             // Dark gray (edge lines)
  BOX_FACE_OUTLINE: '#1a1a1a',     // Very dark gray (face outlines)
  
  // Different colors for different faces (helpful for learning)
  TOP_FACE: '#FF6B6B',             // Red
  BOTTOM_FACE: '#4ECDC4',          // Teal
  FRONT_FACE: '#95E1D3',           // Mint green
  BACK_FACE: '#FFE66D',            // Warm yellow
  LEFT_FACE: '#95A5FF',            // Soft purple
  RIGHT_FACE: '#FF9FF3',           // Pink
  
  // Text colors
  LABEL_TEXT: '#000000',           // Black text
  LABEL_BACKGROUND: 'rgba(255, 255, 255, 0.9)',  // Semi-transparent white
  
  // UI colors
  BUTTON_BACKGROUND: '#4A90E2',    // Bright blue
  BUTTON_TEXT: '#FFFFFF',          // White
  BUTTON_HOVER: '#2E5C8A',         // Darker blue
  INPUT_BORDER: '#CCCCCC',         // Light gray
  
  // Explanations and info text
  INFO_BACKGROUND: '#FFF9E6',      // Light yellow
  INFO_TEXT: '#333333'             // Dark gray
};

// ============================================================================
// CANVAS SIZES
// ============================================================================

const SIZES = {
  // Canvas dimensions (responsive, but these are base sizes)
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 600,
  
  // Text sizes (for educational clarity)
  FONT_TITLE: '24px',
  FONT_LABEL: '18px',
  FONT_DIMENSION: '16px',
  FONT_DESCRIPTION: '14px',
  FONT_SMALL: '12px',
  
  // Font family (sans-serif for clarity)
  FONT_FAMILY: '"Arial", "Helvetica Neue", sans-serif',
  
  // Drawing sizes
  LINE_WIDTH: 2,                   // Thickness of box edges
  LINE_WIDTH_FOLD: 2,              // Thickness of fold lines in net
  LINE_WIDTH_HIGHLIGHT: 3,         // Thicker lines when highlighted
  
  // Padding and spacing
  CANVAS_PADDING: 20,              // Space around canvas
  FACE_LABEL_OFFSET: 10,           // Distance of label from face
};

// ============================================================================
// SLIDER CONFIGURATION - For dimension input controls
// ============================================================================

const SLIDER_CONFIG = {
  MIN_VALUE: 1,                    // Minimum dimension: 1 cm
  MAX_VALUE: 20,                   // Maximum dimension: 20 cm
  STEP: 0.5,                       // Allow half-unit measurements (1, 1.5, 2, etc.)
  
  // Default starting values (creates a nice varied box)
  DEFAULT_LENGTH: 6,               // 6 cm
  DEFAULT_WIDTH: 4,                // 4 cm
  DEFAULT_HEIGHT: 3,               // 3 cm
  
  // Units display
  UNITS: 'cm',                     // Centimeters
};

// ============================================================================
// ANIMATION CONFIGURATION
// ============================================================================

const ANIMATION_CONFIG = {
  // Fold/unfold transition timing
  FOLD_UNFOLD_DURATION: 1000,      // 1 second (slow, easy to follow)
  
  // Frame rate
  TARGET_FPS: 60,                  // Smooth animation target
  
  // Easing type (for future enhancement)
  EASING: 'linear',                // Linear for educational simplicity
};

// ============================================================================
// GEOMETRY CONSTRAINTS
// ============================================================================

const GEOMETRY = {
  // Tolerance for floating point comparison (for detecting cubes)
  FLOAT_TOLERANCE: 0.0001,
  
  // Decimal places for display
  DECIMAL_PLACES: 2,
  
  // Minimum size for calculations to avoid division by very small numbers
  MINIMUM_VALUE: 0.1,
};

// ============================================================================
// ISOMETRIC PROJECTION SETTINGS
// ============================================================================

const PROJECTION = {
  // Isometric projection angles and scales
  SCALE_FACTOR: 50,                // Pixels per cm (adjusts size of visualization)
  ROTATION_SPEED: 0.02,            // Radians per frame (automatic rotation)
  CAMERA_DISTANCE: 25,             // Distance from camera to center of box
};

// ============================================================================
// MODE STRINGS - For consistency across code
// ============================================================================

const MODES = {
  FOLDED: 'folded',
  UNFOLDED: 'unfolded'
};

// ============================================================================
// HELPER: Get contrasting text color for a background
// ============================================================================

/**
 * Determines if a color is "light" or "dark" to choose appropriate text color
 * @param {string} hexColor - Color in hex format (#RRGGBB)
 * @returns {string} - Either '#000000' (black) or '#FFFFFF' (white)
 */
function getContrastingTextColor(hexColor) {
  // Convert hex to RGB and calculate brightness
  const r = parseInt(hexColor.substr(1, 2), 16);
  const g = parseInt(hexColor.substr(3, 2), 16);
  const b = parseInt(hexColor.substr(5, 2), 16);
  
  // Luminance formula
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  
  // If bright, use dark text; if dark, use light text
  return brightness > 128 ? '#000000' : '#FFFFFF';
}

// ============================================================================
// EXPORT FOR USE IN OTHER MODULES
// ============================================================================

// Node.js style export (if using modules)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    COLORS,
    SIZES,
    SLIDER_CONFIG,
    ANIMATION_CONFIG,
    GEOMETRY,
    PROJECTION,
    MODES,
    getContrastingTextColor
  };
}
