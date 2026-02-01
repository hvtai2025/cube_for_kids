/**
 * GEOMETRY.JS - Mathematical Core Module
 * 
 * This module contains pure mathematical functions for calculating properties
 * of rectangular prisms and cubes. All functions:
 * - Take dimensions as parameters (no internal state)
 * - Return calculated values (no side effects)
 * - Can be tested independently
 * - Include educational comments explaining the formulas
 * 
 * Grade 5 Focus: Functions calculate surface area and volume with simple formulas
 * No framework dependencies - pure vanilla JavaScript
 */

/**
 * Calculate the TOTAL SURFACE AREA of a rectangular prism
 * 
 * Think of it like wrapping paper: we need to cover all 6 faces of the box.
 * 
 * A rectangular prism has:
 * - 2 faces with area: length × width (top and bottom)
 * - 2 faces with area: length × height (front and back)
 * - 2 faces with area: width × height (left and right)
 * 
 * Formula: Surface Area = 2(lw + lh + wh)
 * Where: l = length, w = width, h = height
 * 
 * Example: If length=6, width=4, height=3:
 *   SA = 2(6×4 + 6×3 + 4×3)
 *   SA = 2(24 + 18 + 12)
 *   SA = 2(54)
 *   SA = 108 cm²
 * 
 * @param {number} length - The length of the box in cm
 * @param {number} width - The width of the box in cm
 * @param {number} height - The height of the box in cm
 * @returns {number} - Total surface area in cm²
 * @throws {Error} - If any dimension is not a positive number
 */
function calculateSurfaceArea(length, width, height) {
  // Validate inputs are positive numbers
  validateDimensions(length, width, height);
  
  // Calculate area of each pair of opposite faces
  const topBottomArea = length * width;      // Top and bottom faces
  const frontBackArea = length * height;     // Front and back faces
  const leftRightArea = width * height;      // Left and right faces
  
  // Add all faces (2 of each type)
  const totalSurfaceArea = 2 * (topBottomArea + frontBackArea + leftRightArea);
  
  return roundTo(totalSurfaceArea, 2);
}

/**
 * Calculate LATERAL SURFACE AREA (surface area "around" the box)
 * 
 * This is the wrapping paper around the SIDES of the box, NOT including
 * the top and bottom faces. Useful for understanding what part of the
 * surface is visible when the box is sitting on a table.
 * 
 * The 4 vertical faces wrap around the box in a rectangle that:
 * - Has width = perimeter of the base = 2(length + width)
 * - Has height = height of the box
 * 
 * Formula: Lateral Surface Area = 2h(l + w)
 * Where: l = length, w = width, h = height
 * 
 * Example: If length=6, width=4, height=3:
 *   LSA = 2 × 3 × (6 + 4)
 *   LSA = 6 × 10
 *   LSA = 60 cm²
 * 
 * @param {number} length - The length of the box in cm
 * @param {number} width - The width of the box in cm
 * @param {number} height - The height of the box in cm
 * @returns {number} - Lateral surface area in cm²
 * @throws {Error} - If any dimension is not a positive number
 */
function calculateSurfaceAreaAround(length, width, height) {
  // Validate inputs are positive numbers
  validateDimensions(length, width, height);
  
  // Calculate the perimeter of the base (length + width on two sides)
  const basePerimeter = 2 * (length + width);
  
  // Lateral surface area = perimeter × height
  const lateralSurfaceArea = basePerimeter * height;
  
  return roundTo(lateralSurfaceArea, 2);
}

/**
 * Calculate the VOLUME of a rectangular prism
 * 
 * Volume is the amount of space INSIDE the box. Imagine filling it with water
 * or marbles - volume tells you how much you can fit inside!
 * 
 * For a rectangular box, volume is simply:
 * Volume = length × width × height
 * 
 * Think of it like building blocks: if you have a 6×4×3 arrangement,
 * that's 6 × 4 × 3 = 72 blocks total.
 * 
 * Formula: Volume = l × w × h
 * Where: l = length, w = width, h = height
 * 
 * Example: If length=6, width=4, height=3:
 *   V = 6 × 4 × 3
 *   V = 72 cm³
 * 
 * @param {number} length - The length of the box in cm
 * @param {number} width - The width of the box in cm
 * @param {number} height - The height of the box in cm
 * @returns {number} - Volume in cm³
 * @throws {Error} - If any dimension is not a positive number
 */
function calculateVolume(length, width, height) {
  // Validate inputs are positive numbers
  validateDimensions(length, width, height);
  
  // Volume is the product of all three dimensions
  const volume = length * width * height;
  
  return roundTo(volume, 2);
}

/**
 * Get the INDIVIDUAL AREAS of each face
 * 
 * A rectangular prism has 6 faces:
 * - Top and Bottom: length × width
 * - Front and Back: length × height
 * - Left and Right: width × height
 * 
 * This is useful for visualizing the net (unfolded box) where each face
 * is drawn separately with its own dimensions labeled.
 * 
 * @param {number} length - The length of the box in cm
 * @param {number} width - The width of the box in cm
 * @param {number} height - The height of the box in cm
 * @returns {object} - Object containing areas of all 6 faces:
 *                     { top, bottom, front, back, left, right }
 *                     Each value is in cm²
 * @throws {Error} - If any dimension is not a positive number
 */
function getCubeFaceAreas(length, width, height) {
  // Validate inputs are positive numbers
  validateDimensions(length, width, height);
  
  // Calculate each face area
  const topArea = length * width;      // Top face
  const bottomArea = length * width;   // Bottom face (same as top)
  const frontArea = length * height;   // Front face (looking at the box head-on)
  const backArea = length * height;    // Back face (behind the box)
  const leftArea = width * height;     // Left side face
  const rightArea = width * height;    // Right side face
  
  // Return object with all face areas
  return {
    top: roundTo(topArea, 2),
    bottom: roundTo(bottomArea, 2),
    front: roundTo(frontArea, 2),
    back: roundTo(backArea, 2),
    left: roundTo(leftArea, 2),
    right: roundTo(rightArea, 2)
  };
}

/**
 * Check if the box is a CUBE
 * 
 * A cube is a special rectangular prism where ALL edges are equal.
 * All three dimensions (length, width, height) must be the same.
 * 
 * Examples:
 * - 5cm × 5cm × 5cm = CUBE ✓
 * - 3cm × 3cm × 3cm = CUBE ✓
 * - 4cm × 4cm × 5cm = NOT a cube (heights different)
 * - 6cm × 4cm × 3cm = NOT a cube (all different)
 * 
 * @param {number} length - The length of the box in cm
 * @param {number} width - The width of the box in cm
 * @param {number} height - The height of the box in cm
 * @returns {boolean} - True if all dimensions are equal, false otherwise
 * @throws {Error} - If any dimension is not a positive number
 */
function isCube(length, width, height) {
  // Validate inputs are positive numbers
  validateDimensions(length, width, height);
  
  // A cube has all dimensions equal
  // Use tolerance for floating point comparison (since 5.0000001 should be treated as 5)
  const TOLERANCE = 0.001;  // Allow tiny differences due to floating point math
  
  const lengthWidthDifference = Math.abs(length - width);
  const widthHeightDifference = Math.abs(width - height);
  
  // If all differences are smaller than tolerance, it's a cube
  return (lengthWidthDifference < TOLERANCE) && (widthHeightDifference < TOLERANCE);
}

/**
 * Get a description of the box type
 * 
 * Returns a friendly description suitable for students:
 * - If it's a cube: "This is a CUBE"
 * - If it's not: "This is a RECTANGULAR PRISM"
 * 
 * @param {number} length - The length of the box in cm
 * @param {number} width - The width of the box in cm
 * @param {number} height - The height of the box in cm
 * @returns {string} - Description of the box type
 */
function getBoxDescription(length, width, height) {
  if (isCube(length, width, height)) {
    return "This is a CUBE (all edges are equal)";
  } else {
    return "This is a RECTANGULAR PRISM";
  }
}

/**
 * HELPER FUNCTION: Validate that dimensions are positive numbers
 * 
 * All geometry functions require positive dimensions. This helper
 * checks the input and throws an error with a helpful message if
 * the input is invalid.
 * 
 * @param {number} length - The length of the box in cm
 * @param {number} width - The width of the box in cm
 * @param {number} height - The height of the box in cm
 * @throws {Error} - If any dimension is not a positive number
 */
function validateDimensions(length, width, height) {
  // Check if values are numbers
  if (typeof length !== 'number' || typeof width !== 'number' || typeof height !== 'number') {
    throw new Error('Dimensions must be numbers');
  }
  
  // Check if values are positive
  if (length <= 0 || width <= 0 || height <= 0) {
    throw new Error('Dimensions must be positive numbers (greater than 0)');
  }
  
  // Check if values are finite (not Infinity or NaN)
  if (!isFinite(length) || !isFinite(width) || !isFinite(height)) {
    throw new Error('Dimensions must be finite numbers');
  }
}

/**
 * HELPER FUNCTION: Round a number to specified decimal places
 * 
 * Used to clean up decimal calculations. For example, 2.333333333 becomes 2.33
 * 
 * @param {number} value - The number to round
 * @param {number} decimalPlaces - How many decimal places to keep
 * @returns {number} - The rounded number
 */
function roundTo(value, decimalPlaces) {
  const factor = Math.pow(10, decimalPlaces);
  return Math.round(value * factor) / factor;
}

/**
 * HELPER FUNCTION: Format a number for display with units
 * 
 * Makes numbers more readable by adding units and rounding appropriately.
 * 
 * Examples:
 * - formatDimensionForDisplay(5, 'cm') → "5 cm"
 * - formatDimensionForDisplay(72.5, 'cm³') → "72.5 cm³"
 * 
 * @param {number} value - The value to format
 * @param {string} unit - The unit to append (e.g., 'cm', 'cm²', 'cm³')
 * @param {number} decimalPlaces - Decimal places to show (default: 1)
 * @returns {string} - Formatted string ready for display
 */
function formatDimensionForDisplay(value, unit, decimalPlaces = 1) {
  return roundTo(value, decimalPlaces) + ' ' + unit;
}

// ============================================================================
// EXPORT FOR USE IN OTHER MODULES
// ============================================================================

// Node.js style export (if using modules)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    calculateSurfaceArea,
    calculateSurfaceAreaAround,
    calculateVolume,
    getCubeFaceAreas,
    isCube,
    getBoxDescription,
    validateDimensions,
    roundTo,
    formatDimensionForDisplay
  };
}
