/**
 * PHASE 4: User Interaction Handler
 * 
 * Purpose: Manages user input events and state updates for the geometry learning app.
 * This module handles slider events, button toggles, mode switching, and validation
 * of all user interactions.
 * 
 * Educational Focus:
 * - Demonstrates event handling patterns in JavaScript
 * - Shows how to validate user input and maintain application consistency
 * - Illustrates the separation of concerns (UI vs. application logic)
 * 
 * Integration:
 * - Works with main.js for application state management
 * - Used by HTML buttons and sliders to trigger state updates
 * - Coordinates with rendering modules to reflect user changes
 * 
 * Key Functions:
 * - createSliderHandler: Generates event listeners for dimension sliders
 * - createModeToggle: Generates event listeners for mode switching (3D/net)
 * - createAnimationToggle: Generates event listeners for animations
 * - validateSliderValue: Ensures slider input meets constraints
 * - validateDimension: Ensures dimension values are valid
 * - createResetButton: Generates event listener for reset functionality
 * - getInteractionState: Returns current interaction state
 */

/**
 * Validates that a dimension value is within acceptable range
 * 
 * Purpose: Ensures all dimension inputs follow the constraints:
 * - Must be a number
 * - Must be positive (> 0)
 * - Must be within slider range (typically 1-20 cm)
 * 
 * This follows the same validation pattern as Phase 1 (geometry.js)
 * and Phase 3 (net-renderer.js)
 * 
 * @param {number} value - The dimension value to validate
 * @param {number} minValue - Minimum acceptable value (default 0.1)
 * @param {number} maxValue - Maximum acceptable value (default 20)
 * @returns {object} { valid: boolean, error: string|null }
 * 
 * Example:
 * validateDimension(5, 0.1, 20) → { valid: true, error: null }
 * validateDimension(-1, 0.1, 20) → { valid: false, error: "Dimension must be positive" }
 */
function validateDimension(value, minValue = 0.1, maxValue = 20) {
  // Type check: must be a number
  if (typeof value !== 'number' || isNaN(value)) {
    return {
      valid: false,
      error: 'Dimension must be a number'
    };
  }

  // Range check: must be between min and max
  if (value < minValue || value > maxValue) {
    return {
      valid: false,
      error: `Dimension must be between ${minValue} and ${maxValue}`
    };
  }

  return {
    valid: true,
    error: null
  };
}

/**
 * Validates a slider input value
 * 
 * Purpose: Ensures slider values are numeric and within valid range
 * This is called whenever a user interacts with a dimension slider
 * 
 * @param {number} value - The slider value to validate
 * @returns {object} { valid: boolean, error: string|null }
 * 
 * Example:
 * validateSliderValue(5.5) → { valid: true, error: null }
 * validateSliderValue('5') → { valid: false, error: "Value must be a number" }
 */
function validateSliderValue(value) {
  // First coerce to number if it's a string
  const numValue = parseFloat(value);

  // Check if conversion resulted in a valid number
  if (isNaN(numValue)) {
    return {
      valid: false,
      error: 'Value must be a number'
    };
  }

  // Slider values are restricted to 0.5-20 cm by default
  if (numValue < 0.5 || numValue > 20) {
    return {
      valid: false,
      error: 'Slider value must be between 0.5 and 20'
    };
  }

  return {
    valid: true,
    error: null
  };
}

/**
 * Creates a slider event handler function
 * 
 * Purpose: Generates a function that processes user slider interactions
 * When called, this handler validates the input and returns a state update
 * 
 * Educational Pattern:
 * - Shows how to create reusable event handlers
 * - Demonstrates closure pattern (handler has access to onUpdate callback)
 * - Illustrates how to separate validation from state update
 * 
 * @param {string} dimension - Which dimension: 'length', 'width', or 'height'
 * @param {function} onUpdate - Callback function that receives { dimension, value }
 * @returns {function} Event handler that processes slider input
 * 
 * Example:
 * const lengthHandler = createSliderHandler('length', (update) => {
 *   console.log(`Length changed to ${update.value}`);
 * });
 * 
 * // User drags slider to 8 cm
 * lengthHandler(8) → calls onUpdate({ dimension: 'length', value: 8 })
 */
function createSliderHandler(dimension, onUpdate) {
  // Validate inputs to createSliderHandler
  if (!['length', 'width', 'height'].includes(dimension)) {
    throw new Error(`Invalid dimension: ${dimension}. Must be length, width, or height`);
  }

  if (typeof onUpdate !== 'function') {
    throw new Error('onUpdate must be a function');
  }

  // Return the actual event handler
  return function handleSliderChange(newValue) {
    // Validate the new value
    const validation = validateSliderValue(newValue);

    if (!validation.valid) {
      return {
        success: false,
        error: validation.error,
        dimension: dimension
      };
    }

    // Convert to number and round to 0.5 cm increments (slider step)
    const cleanValue = Math.round(parseFloat(newValue) * 2) / 2;

    // Call the update callback with the new state
    onUpdate({
      dimension: dimension,
      value: cleanValue
    });

    return {
      success: true,
      error: null,
      dimension: dimension,
      value: cleanValue
    };
  };
}

/**
 * Creates a mode toggle event handler
 * 
 * Purpose: Generates a function that switches between visualization modes
 * Supports toggling between 3D view and net unfolding view
 * 
 * Educational Pattern:
 * - Shows state toggle implementation
 * - Demonstrates how to validate mode transitions
 * - Illustrates callback-based state management
 * 
 * Valid modes: '3d', 'net'
 * 
 * @param {function} onUpdate - Callback that receives { mode: string }
 * @returns {function} Event handler that processes mode toggle
 * 
 * Example:
 * const modeToggle = createModeToggle((update) => {
 *   console.log(`Mode changed to ${update.mode}`);
 * });
 * 
 * // User clicks "Show Net" button
 * modeToggle('net') → calls onUpdate({ mode: 'net' })
 */
function createModeToggle(onUpdate) {
  if (typeof onUpdate !== 'function') {
    throw new Error('onUpdate must be a function');
  }

  return function handleModeToggle(newMode) {
    // Validate mode selection
    const validModes = ['3d', 'net'];

    if (!validModes.includes(newMode)) {
      return {
        success: false,
        error: `Invalid mode: ${newMode}. Must be 3d or net`,
        currentMode: null
      };
    }

    // Call the update callback with new mode
    onUpdate({
      mode: newMode
    });

    return {
      success: true,
      error: null,
      mode: newMode
    };
  };
}

/**
 * Creates an animation toggle event handler
 * 
 * Purpose: Generates a function that controls animation playback
 * Allows users to start/stop net unfolding animation or box rotation
 * 
 * Educational Pattern:
 * - Shows boolean state toggling
 * - Demonstrates animation state management
 * - Illustrates how to coordinate with animation system
 * 
 * @param {function} onUpdate - Callback that receives { animating: boolean }
 * @returns {function} Event handler that processes animation toggle
 * 
 * Example:
 * const animToggle = createAnimationToggle((update) => {
 *   console.log(`Animation: ${update.animating}`);
 * });
 * 
 * // User clicks "Play Animation"
 * animToggle(true) → calls onUpdate({ animating: true })
 */
function createAnimationToggle(onUpdate) {
  if (typeof onUpdate !== 'function') {
    throw new Error('onUpdate must be a function');
  }

  return function handleAnimationToggle(isAnimating) {
    // Validate input is boolean
    if (typeof isAnimating !== 'boolean') {
      return {
        success: false,
        error: 'Animation state must be a boolean',
        currentState: null
      };
    }

    // Call the update callback
    onUpdate({
      animating: isAnimating
    });

    return {
      success: true,
      error: null,
      animating: isAnimating
    };
  };
}

/**
 * Creates a reset button event handler
 * 
 * Purpose: Generates a function that resets all dimensions to default values
 * This allows students to start over with a fresh box
 * 
 * Educational Pattern:
 * - Shows how to implement a "reset" or "clear" feature
 * - Demonstrates bulk state update pattern
 * 
 * @param {object} defaultDimensions - { length: 6, width: 4, height: 3 }
 * @param {function} onUpdate - Callback that receives reset state
 * @returns {function} Event handler that processes reset
 * 
 * Example:
 * const resetHandler = createResetButton(
 *   { length: 6, width: 4, height: 3 },
 *   (update) => console.log('Reset to defaults')
 * );
 * 
 * // User clicks "Reset"
 * resetHandler() → calls onUpdate({ length: 6, width: 4, height: 3 })
 */
function createResetButton(defaultDimensions, onUpdate) {
  if (typeof defaultDimensions !== 'object' || defaultDimensions === null) {
    throw new Error('defaultDimensions must be an object');
  }

  if (typeof onUpdate !== 'function') {
    throw new Error('onUpdate must be a function');
  }

  return function handleReset() {
    // Validate default dimensions before resetting
    const validations = [
      validateDimension(defaultDimensions.length),
      validateDimension(defaultDimensions.width),
      validateDimension(defaultDimensions.height)
    ];

    // Check if all defaults are valid
    const hasError = validations.some(v => !v.valid);
    if (hasError) {
      return {
        success: false,
        error: 'Default dimensions are invalid'
      };
    }

    // Call update with default values
    onUpdate({
      length: defaultDimensions.length,
      width: defaultDimensions.width,
      height: defaultDimensions.height
    });

    return {
      success: true,
      error: null,
      resetTo: defaultDimensions
    };
  };
}

/**
 * Creates an interaction state object tracking
 * 
 * Purpose: Provides a way to inspect the current interaction state
 * Useful for debugging and understanding what user has interacted with
 * 
 * @param {object} appState - Current application state
 * @returns {object} Interaction state snapshot
 * 
 * Properties:
 * - currentDimensions: { length, width, height } current values
 * - currentMode: '3d' or 'net'
 * - isAnimating: boolean
 * - timestamp: when this state was captured
 * 
 * Example:
 * const state = getInteractionState(appState)
 * // Returns {
 * //   currentDimensions: { length: 6, width: 4, height: 3 },
 * //   currentMode: 'net',
 * //   isAnimating: true,
 * //   timestamp: 1706745600000
 * // }
 */
function getInteractionState(appState) {
  if (typeof appState !== 'object' || appState === null) {
    return {
      valid: false,
      error: 'appState must be an object'
    };
  }

  return {
    valid: true,
    currentDimensions: {
      length: appState.length || 0,
      width: appState.width || 0,
      height: appState.height || 0
    },
    currentMode: appState.mode || '3d',
    isAnimating: appState.animating || false,
    timestamp: Date.now()
  };
}

/**
 * Creates a dimension batch update handler
 * 
 * Purpose: Allows updating multiple dimensions at once
 * Useful when applying preset dimensions or animations
 * 
 * Educational Pattern:
 * - Shows how to validate multiple inputs together
 * - Demonstrates atomic updates (all succeed or all fail)
 * - Useful for maintaining consistency
 * 
 * @param {object} newDimensions - { length: number, width: number, height: number }
 * @param {function} onUpdate - Callback to apply updates
 * @returns {object} Result of batch update operation
 * 
 * Example:
 * const result = createBatchDimensionUpdate(
 *   { length: 5, width: 5, height: 5 },
 *   (update) => console.log('Updated to cube')
 * );
 */
function createBatchDimensionUpdate(newDimensions, onUpdate) {
  if (typeof newDimensions !== 'object' || newDimensions === null) {
    return {
      success: false,
      error: 'newDimensions must be an object'
    };
  }

  if (typeof onUpdate !== 'function') {
    throw new Error('onUpdate must be a function');
  }

  // Validate all dimensions first (atomic check)
  const validations = {
    length: validateDimension(newDimensions.length),
    width: validateDimension(newDimensions.width),
    height: validateDimension(newDimensions.height)
  };

  // If any dimension is invalid, fail the entire operation
  const hasError = Object.values(validations).some(v => !v.valid);
  if (hasError) {
    const errorDimension = Object.entries(validations)
      .find(([_, v]) => !v.valid)?.[0];

    return {
      success: false,
      error: `Invalid ${errorDimension}: ${validations[errorDimension].error}`
    };
  }

  // All valid - apply update
  onUpdate({
    length: newDimensions.length,
    width: newDimensions.width,
    height: newDimensions.height
  });

  return {
    success: true,
    error: null,
    updatedDimensions: newDimensions
  };
}

/**
 * Helper function to create a preset selector
 * 
 * Purpose: Allows students to quickly select predefined box shapes
 * Common presets: cube, tall box, wide box, thin box
 * 
 * Educational Value:
 * - Introduces the concept of presets/templates
 * - Provides quick access to interesting geometries for exploration
 * 
 * @param {string} presetName - Name of preset: 'cube', 'tall', 'wide', 'thin'
 * @param {function} onUpdate - Callback to apply preset
 * @returns {object} Result of preset selection
 * 
 * Example:
 * createPresetSelector('cube', (update) => applyUpdate(update));
 * // Returns { success: true, preset: 'cube', dimensions: { 5, 5, 5 } }
 */
function createPresetSelector(presetName, onUpdate) {
  const presets = {
    cube: { length: 5, width: 5, height: 5 },
    tall: { length: 4, width: 4, height: 8 },
    wide: { length: 8, width: 6, height: 3 },
    thin: { length: 6, width: 4, height: 1.5 }
  };

  if (!presets[presetName]) {
    return {
      success: false,
      error: `Unknown preset: ${presetName}. Available: ${Object.keys(presets).join(', ')}`
    };
  }

  if (typeof onUpdate !== 'function') {
    throw new Error('onUpdate must be a function');
  }

  const preset = presets[presetName];

  // Use batch update to apply preset
  return createBatchDimensionUpdate(preset, onUpdate);
}

// Export all functions for use in tests and application
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    validateDimension,
    validateSliderValue,
    createSliderHandler,
    createModeToggle,
    createAnimationToggle,
    createResetButton,
    getInteractionState,
    createBatchDimensionUpdate,
    createPresetSelector
  };
}
