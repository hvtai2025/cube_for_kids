/**
 * MAIN.JS - Application Initialization & State Management
 * 
 * This file serves as the central hub of the application:
 * 1. Initializes all modules on page load
 * 2. Manages global application state
 * 3. Coordinates communication between UI, math, and rendering modules
 * 4. Handles the main animation loop using requestAnimationFrame
 * 
 * The application follows a unidirectional data flow:
 * User Input → State Update → Calculations → Rendering → Display
 */

// ============================================================================
// GLOBAL APPLICATION STATE
// ============================================================================

/**
 * appState - The single source of truth for the entire application
 * 
 * This object holds all data that needs to be shared between modules:
 * - Current dimensions (length, width, height)
 * - Current viewing mode (folded or unfolded)
 * - Animation state (whether we're mid-transition)
 * - Calculated values (surface area, volume, etc.)
 * 
 * IMPORTANT: All modules should read from this state object.
 * State is only modified through updateAppState() function.
 */
const appState = {
  // Current box dimensions in cm
  dimensions: {
    length: SLIDER_CONFIG.DEFAULT_LENGTH,
    width: SLIDER_CONFIG.DEFAULT_WIDTH,
    height: SLIDER_CONFIG.DEFAULT_HEIGHT
  },
  
  // Current visualization mode: 'folded' or 'unfolded'
  mode: MODES.FOLDED,
  
  // Animation state: 0.0 (start) to 1.0 (complete)
  // Used for smooth transitions between folded and unfolded states
  animationProgress: 0,
  
  // Whether animation is currently running
  isAnimating: false,
  
  // Timestamp of when animation started (for timing calculations)
  animationStartTime: null,
  
  // Cached calculation results
  calculations: {
    surfaceAreaTotal: null,
    surfaceAreaAround: null,
    volume: null,
    faceAreas: null,
    isCube: null,
    description: null
  },
  
  // References to DOM elements (cached for performance)
  domElements: {
    canvas: null,
    lengthSlider: null,
    widthSlider: null,
    heightSlider: null,
    modeToggleButton: null,
    resultsContainer: null
  }
};

// ============================================================================
// STATE MANAGEMENT FUNCTIONS
// ============================================================================

/**
 * Update application state and trigger necessary updates
 * 
 * This is the ONLY way to modify appState. It ensures that whenever
 * state changes, all dependent calculations and renderings are updated.
 * 
 * @param {object} updates - Object containing properties to update
 * @example
 *   updateAppState({
 *     dimensions: { length: 8, width: 5, height: 4 },
 *     mode: MODES.UNFOLDED
 *   })
 */
function updateAppState(updates) {
  // Update state with new values
  Object.assign(appState, updates);
  
  // If dimensions changed, recalculate all geometry
  if (updates.dimensions) {
    recalculateGeometry();
  }
  
  // If mode changed, start animation
  if (updates.mode && !appState.isAnimating) {
    startModeAnimation();
  }
}

/**
 * Recalculate all geometry values based on current dimensions
 * 
 * Called whenever dimensions change. Updates all cached calculations
 * so they're ready for display and rendering.
 */
function recalculateGeometry() {
  const { length, width, height } = appState.dimensions;
  
  try {
    // Use the math module to calculate all values
    appState.calculations = {
      surfaceAreaTotal: calculateSurfaceArea(length, width, height),
      surfaceAreaAround: calculateSurfaceAreaAround(length, width, height),
      volume: calculateVolume(length, width, height),
      faceAreas: getCubeFaceAreas(length, width, height),
      isCube: isCube(length, width, height),
      description: getBoxDescription(length, width, height)
    };
  } catch (error) {
    // If calculation fails (bad input), log error but don't crash
    console.error('Geometry calculation error:', error.message);
  }
}

// ============================================================================
// ANIMATION MANAGEMENT
// ============================================================================

/**
 * Start the fold/unfold animation
 * 
 * When user toggles between folded and unfolded mode, we animate
 * the transition over ANIMATION_CONFIG.FOLD_UNFOLD_DURATION milliseconds.
 * The animation progress is tracked in appState.animationProgress
 */
function startModeAnimation() {
  appState.isAnimating = true;
  appState.animationProgress = 0;
  appState.animationStartTime = Date.now();
  
  // Continue animation via animation loop
  requestAnimationFrame(updateAnimation);
}

/**
 * Update animation progress and schedule next frame
 * 
 * This is called every frame during animation. It:
 * 1. Calculates how much time has passed
 * 2. Updates animationProgress (0.0 to 1.0)
 * 3. Re-renders the scene with new animation state
 * 4. Schedules next frame if animation still running
 */
function updateAnimation() {
  if (!appState.isAnimating) {
    return; // Animation complete
  }
  
  // Calculate elapsed time since animation started
  const currentTime = Date.now();
  const elapsedTime = currentTime - appState.animationStartTime;
  
  // Calculate progress as a value from 0 to 1
  // When elapsed time >= duration, progress = 1.0 (animation complete)
  appState.animationProgress = Math.min(
    elapsedTime / ANIMATION_CONFIG.FOLD_UNFOLD_DURATION,
    1.0
  );
  
  // Re-render scene with current animation progress
  renderFrame();
  
  // If animation not complete, schedule next frame
  if (appState.animationProgress < 1.0) {
    requestAnimationFrame(updateAnimation);
  } else {
    // Animation complete
    appState.isAnimating = false;
  }
}

// ============================================================================
// RENDERING
// ============================================================================

/**
 * Main rendering function - draws the current state to canvas
 * 
 * This is called:
 * - When dimensions change (via slider)
 * - Every animation frame (during fold/unfold transition)
 * - When mode toggles
 */
function renderFrame() {
  if (!appState.domElements.canvas) {
    return; // Canvas not ready yet
  }
  
  // Clear canvas
  const ctx = appState.domElements.canvas.getContext('2d');
  ctx.clearRect(
    0, 0,
    appState.domElements.canvas.width,
    appState.domElements.canvas.height
  );
  
  // Draw appropriate visualization based on current mode
  if (appState.mode === MODES.FOLDED) {
    // Draw 3D box with fold/unfold animation
    drawFoldedBox(
      appState.dimensions.length,
      appState.dimensions.width,
      appState.dimensions.height,
      appState.animationProgress
    );
  } else {
    // Draw unfolded net with animation
    drawUnfoldedNet(
      appState.dimensions.length,
      appState.dimensions.width,
      appState.dimensions.height,
      appState.animationProgress
    );
  }
  
  // Update text results display
  updateResultsDisplay();
}

/**
 * Update the DOM text display with current calculations
 * 
 * Shows surface area, volume, box description, and formulas
 */
function updateResultsDisplay() {
  if (!appState.domElements.resultsContainer) {
    return;
  }
  
  const calc = appState.calculations;
  
  // Build HTML for results display
  let resultsHTML = `
    <div class="results">
      <h2>Box Properties</h2>
      <p class="box-type">${calc.description}</p>
      
      <div class="formulas">
        <div class="formula-row">
          <span class="label">Total Surface Area:</span>
          <span class="formula">2(lw + lh + wh) = 2(${calc.faceAreas.top.toFixed(0)} + ${calc.faceAreas.front.toFixed(0)} + ${calc.faceAreas.left.toFixed(0)})</span>
          <span class="result">${calc.surfaceAreaTotal} cm²</span>
        </div>
        
        <div class="formula-row">
          <span class="label">Surface Area Around:</span>
          <span class="formula">2h(l + w) = 2 × ${appState.dimensions.height} × (${appState.dimensions.length} + ${appState.dimensions.width})</span>
          <span class="result">${calc.surfaceAreaAround} cm²</span>
        </div>
        
        <div class="formula-row">
          <span class="label">Volume:</span>
          <span class="formula">l × w × h = ${appState.dimensions.length} × ${appState.dimensions.width} × ${appState.dimensions.height}</span>
          <span class="result">${calc.volume} cm³</span>
        </div>
      </div>
      
      <div class="explanations">
        <p><strong>Surface Area</strong> is the total area of wrapping paper needed to cover the entire box.</p>
        <p><strong>Volume</strong> is the amount of space inside the box.</p>
      </div>
    </div>
  `;
  
  appState.domElements.resultsContainer.innerHTML = resultsHTML;
}

// ============================================================================
// EVENT HANDLERS
// ============================================================================

/**
 * Handle slider input from dimension controls
 * 
 * Called when user moves length, width, or height slider.
 * Updates dimensions and triggers recalculation and re-render.
 * 
 * @param {string} dimension - Which dimension changed: 'length', 'width', or 'height'
 * @param {number} value - New value from slider
 */
function handleSliderChange(dimension, value) {
  // Parse value to number and clamp to valid range
  const numValue = parseFloat(value);
  
  if (numValue < SLIDER_CONFIG.MIN_VALUE || numValue > SLIDER_CONFIG.MAX_VALUE) {
    return; // Invalid value, ignore
  }
  
  // Update just this dimension
  const newDimensions = {
    length: appState.dimensions.length,
    width: appState.dimensions.width,
    height: appState.dimensions.height
  };
  newDimensions[dimension] = numValue;
  
  // Update state (which triggers recalculation and render)
  updateAppState({
    dimensions: newDimensions
  });
}

/**
 * Handle mode toggle button click
 * 
 * Called when user clicks the "Fold/Unfold" button.
 * Switches mode between folded and unfolded.
 */
function handleModeToggle() {
  const newMode = appState.mode === MODES.FOLDED ? MODES.UNFOLDED : MODES.FOLDED;
  
  updateAppState({
    mode: newMode
  });
  
  // Update button text
  const buttonText = appState.mode === MODES.FOLDED ? 'Unfold the Box' : 'Fold the Box';
  if (appState.domElements.modeToggleButton) {
    appState.domElements.modeToggleButton.textContent = buttonText;
  }
}

/**
 * Handle reset button click
 * 
 * Reset all dimensions to default values
 */
function handleReset() {
  updateAppState({
    dimensions: {
      length: SLIDER_CONFIG.DEFAULT_LENGTH,
      width: SLIDER_CONFIG.DEFAULT_WIDTH,
      height: SLIDER_CONFIG.DEFAULT_HEIGHT
    },
    mode: MODES.FOLDED,
    animationProgress: 0,
    isAnimating: false
  });
  
  // Update slider positions
  if (appState.domElements.lengthSlider) {
    appState.domElements.lengthSlider.value = SLIDER_CONFIG.DEFAULT_LENGTH;
  }
  if (appState.domElements.widthSlider) {
    appState.domElements.widthSlider.value = SLIDER_CONFIG.DEFAULT_WIDTH;
  }
  if (appState.domElements.heightSlider) {
    appState.domElements.heightSlider.value = SLIDER_CONFIG.DEFAULT_HEIGHT;
  }
}

// ============================================================================
// INITIALIZATION
// ============================================================================

/**
 * Initialize the entire application
 * 
 * This function runs when the page loads. It:
 * 1. Finds all DOM elements needed
 * 2. Sets up event listeners
 * 3. Performs initial calculations
 * 4. Renders first frame
 */
function initializeApp() {
  console.log('Initializing Cube for Kids application...');
  
  // Cache DOM elements for fast access
  appState.domElements.canvas = document.getElementById('canvas-box');
  appState.domElements.lengthSlider = document.getElementById('length-slider');
  appState.domElements.widthSlider = document.getElementById('width-slider');
  appState.domElements.heightSlider = document.getElementById('height-slider');
  appState.domElements.modeToggleButton = document.getElementById('mode-toggle-button');
  appState.domElements.resultsContainer = document.getElementById('results-container');
  
  // Verify all required elements exist
  if (!appState.domElements.canvas) {
    console.error('ERROR: Canvas element not found! Make sure HTML has <canvas id="canvas-box">');
    return;
  }
  
  // Set canvas size
  const canvasWidth = Math.min(window.innerWidth * 0.6, SIZES.CANVAS_WIDTH);
  const canvasHeight = Math.min(window.innerHeight * 0.7, SIZES.CANVAS_HEIGHT);
  appState.domElements.canvas.width = canvasWidth;
  appState.domElements.canvas.height = canvasHeight;
  
  // Set up event listeners
  if (appState.domElements.lengthSlider) {
    appState.domElements.lengthSlider.addEventListener('input', (e) => {
      handleSliderChange('length', e.target.value);
    });
  }
  
  if (appState.domElements.widthSlider) {
    appState.domElements.widthSlider.addEventListener('input', (e) => {
      handleSliderChange('width', e.target.value);
    });
  }
  
  if (appState.domElements.heightSlider) {
    appState.domElements.heightSlider.addEventListener('input', (e) => {
      handleSliderChange('height', e.target.value);
    });
  }
  
  if (appState.domElements.modeToggleButton) {
    appState.domElements.modeToggleButton.addEventListener('click', handleModeToggle);
  }
  
  // Set initial slider values to match defaults
  if (appState.domElements.lengthSlider) {
    appState.domElements.lengthSlider.value = SLIDER_CONFIG.DEFAULT_LENGTH;
  }
  if (appState.domElements.widthSlider) {
    appState.domElements.widthSlider.value = SLIDER_CONFIG.DEFAULT_WIDTH;
  }
  if (appState.domElements.heightSlider) {
    appState.domElements.heightSlider.value = SLIDER_CONFIG.DEFAULT_HEIGHT;
  }
  
  // Perform initial calculation
  recalculateGeometry();
  
  // Render initial frame
  renderFrame();
  
  console.log('✓ Application initialized successfully!');
  console.log('Current dimensions:', appState.dimensions);
}

// ============================================================================
// START APPLICATION WHEN PAGE LOADS
// ============================================================================

// Wait for DOM to be fully loaded before initializing
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  // DOM already loaded (if script runs late)
  initializeApp();
}
