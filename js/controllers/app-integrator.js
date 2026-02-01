/**
 * PHASE 5: UI Integration & End-to-End Coordination
 * 
 * Purpose: Coordinates all previous modules (math, 3D rendering, net visualization,
 * user interaction) into a cohesive application with comprehensive state management.
 * 
 * This is the final integration layer that orchestrates:
 * - Phase 1 (Math): Surface area, volume calculations
 * - Phase 2 (3D Rendering): Isometric projection, canvas drawing
 * - Phase 3 (Net Visualization): Net unfolding, face positioning
 * - Phase 4 (User Interaction): Sliders, buttons, mode toggles
 * 
 * Educational Focus:
 * - Demonstrates how modular systems work together
 * - Shows pattern of orchestration and coordination
 * - Illustrates complete application architecture
 * 
 * Responsibilities:
 * - Application state initialization and persistence
 * - Render frame coordination (3D vs. net view)
 * - Animation loop management
 * - Error recovery and state validation
 * - Performance monitoring and logging
 */

/**
 * Creates the core application integrator that coordinates all modules
 * 
 * Purpose: Central orchestration point for entire application
 * Manages state flow between user interactions and rendering modules
 * 
 * @param {object} config - Configuration object with:
 *   - canvasElement: HTML canvas element
 *   - math: Math module (Phase 1)
 *   - projection: 3D projection module (Phase 2)
 *   - canvas: Canvas renderer module (Phase 2)
 *   - net: Net renderer module (Phase 3)
 *   - interaction: Interaction handler module (Phase 4)
 * @returns {object} Application coordinator with render and update methods
 * 
 * Example:
 * const app = createAppIntegrator({
 *   canvasElement: document.getElementById('canvas'),
 *   math: geometryModule,
 *   projection: projectionModule,
 *   canvas: canvasModule,
 *   net: netModule,
 *   interaction: interactionModule
 * });
 */
function createAppIntegrator(config) {
  // Validate all required modules are provided
  const requiredModules = ['canvasElement', 'math', 'projection', 'canvas', 'net', 'interaction'];
  const missingModules = requiredModules.filter(mod => !config[mod]);

  if (missingModules.length > 0) {
    throw new Error(`Missing required modules: ${missingModules.join(', ')}`);
  }

  // Get canvas context
  const ctx = config.canvasElement.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to get 2D canvas context');
  }

  // Initialize application state
  const state = {
    dimensions: {
      length: 6,
      width: 4,
      height: 3
    },
    mode: '3d', // '3d' or 'net'
    animating: false,
    animationProgress: 0,
    rotation: 0,
    timestamp: Date.now(),
    frameCount: 0,
    isValid: true,
    lastError: null
  };

  // Render statistics for monitoring performance
  const stats = {
    totalFrames: 0,
    totalRenderTime: 0,
    averageRenderTime: 0,
    lastRenderTime: 0
  };

  /**
   * Validates current application state
   * Ensures all dimensions are within acceptable ranges
   * 
   * @returns {object} { valid: boolean, error: string|null }
   */
  function validateState() {
    // Validate dimensions
    if (!state.dimensions.length || !state.dimensions.width || !state.dimensions.height) {
      return {
        valid: false,
        error: 'Dimensions are not properly initialized'
      };
    }

    // Check dimension ranges
    if (state.dimensions.length < 0.1 || state.dimensions.length > 20) {
      return {
        valid: false,
        error: 'Length dimension out of range (0.1-20)'
      };
    }

    if (state.dimensions.width < 0.1 || state.dimensions.width > 20) {
      return {
        valid: false,
        error: 'Width dimension out of range (0.1-20)'
      };
    }

    if (state.dimensions.height < 0.1 || state.dimensions.height > 20) {
      return {
        valid: false,
        error: 'Height dimension out of range (0.1-20)'
      };
    }

    // Validate mode
    if (!['3d', 'net'].includes(state.mode)) {
      return {
        valid: false,
        error: `Invalid mode: ${state.mode}`
      };
    }

    // Validate animation values
    if (typeof state.animating !== 'boolean') {
      return {
        valid: false,
        error: 'Animating must be a boolean'
      };
    }

    if (state.animationProgress < 0 || state.animationProgress > 1) {
      return {
        valid: false,
        error: 'Animation progress must be between 0 and 1'
      };
    }

    return {
      valid: true,
      error: null
    };
  }

  /**
   * Updates application state from user interaction
   * 
   * @param {object} update - State update with any of:
   *   - dimension: 'length'|'width'|'height', value: number
   *   - mode: '3d'|'net'
   *   - animating: boolean
   *   - rotation: number
   * @returns {object} { success: boolean, error: string|null }
   */
  function updateState(update) {
    try {
      // Handle dimension update
      if (update.dimension && typeof update.value !== 'undefined') {
        if (!['length', 'width', 'height'].includes(update.dimension)) {
          return {
            success: false,
            error: `Invalid dimension: ${update.dimension}`
          };
        }

        state.dimensions[update.dimension] = update.value;
        state.animationProgress = 0; // Reset animation when dimensions change
      }

      // Handle mode change
      if (typeof update.mode !== 'undefined' && update.mode !== null) {
        if (!['3d', 'net'].includes(update.mode)) {
          return {
            success: false,
            error: `Invalid mode: ${update.mode}`
          };
        }

        state.mode = update.mode;
        state.animationProgress = 0; // Reset animation when changing modes
      }

      // Handle animation toggle
      if (typeof update.animating !== 'undefined') {
        state.animating = update.animating;
        if (!update.animating) {
          state.animationProgress = 0; // Reset progress when stopping
        }
      }

      // Handle rotation
      if (typeof update.rotation !== 'undefined') {
        state.rotation = update.rotation % 360; // Normalize rotation
      }

      // Validate new state
      const validation = validateState();
      state.isValid = validation.valid;
      if (!validation.valid) {
        state.lastError = validation.error;
        return {
          success: false,
          error: validation.error
        };
      }

      state.lastError = null;
      state.timestamp = Date.now();

      return {
        success: true,
        error: null
      };
    } catch (error) {
      state.lastError = error.message;
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Calculates geometry for current dimensions
   * Uses Phase 1 math module
   * 
   * @returns {object} Calculated geometry or error
   */
  function calculateGeometry() {
    try {
      const geometry = {
        surfaceArea: config.math.calculateSurfaceArea(
          state.dimensions.length,
          state.dimensions.width,
          state.dimensions.height
        ),
        volume: config.math.calculateVolume(
          state.dimensions.length,
          state.dimensions.width,
          state.dimensions.height
        ),
        isCube: config.math.isCube(
          state.dimensions.length,
          state.dimensions.width,
          state.dimensions.height
        ),
        description: config.math.getBoxDescription(
          state.dimensions.length,
          state.dimensions.width,
          state.dimensions.height
        )
      };

      return {
        success: true,
        geometry: geometry
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Updates animation progress
   * Called on each animation frame
   * 
   * @param {number} deltaTime - Time elapsed since last frame in milliseconds
   * @returns {object} { animating: boolean, progress: number }
   */
  function updateAnimation(deltaTime) {
    if (!state.animating) {
      return {
        animating: false,
        progress: state.animationProgress
      };
    }

    // Animation plays over 1 second (1000ms)
    const animationDuration = 1000;
    state.animationProgress += deltaTime / animationDuration;

    // Clamp to 0-1 range and stop when complete
    if (state.animationProgress >= 1) {
      state.animationProgress = 1;
      state.animating = false;
    }

    return {
      animating: state.animating,
      progress: state.animationProgress
    };
  }

  /**
   * Renders current frame based on mode
   * Coordinates between 3D and net rendering modules
   * 
   * @returns {object} { success: boolean, renderTime: number, error: string|null }
   */
  function renderFrame() {
    const startTime = performance.now();

    try {
      // Clear canvas
      const width = config.canvasElement.width;
      const height = config.canvasElement.height;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      // Render based on mode
      if (state.mode === '3d') {
        renderBox3D();
      } else if (state.mode === 'net') {
        renderNetView();
      }

      const endTime = performance.now();
      const renderTime = endTime - startTime;

      // Update statistics
      stats.totalFrames++;
      stats.lastRenderTime = renderTime;
      stats.totalRenderTime += renderTime;
      stats.averageRenderTime = stats.totalRenderTime / stats.totalFrames;

      return {
        success: true,
        renderTime: renderTime,
        error: null
      };
    } catch (error) {
      state.lastError = error.message;
      return {
        success: false,
        renderTime: 0,
        error: error.message
      };
    }
  }

  /**
   * Renders the 3D box view using Phase 2 modules
   * 
   * @private
   */
  function renderBox3D() {
    // Get box vertices and project to 2D using Phase 2
    const vertices = config.projection.getBoxVertices(
      state.dimensions.length,
      state.dimensions.width,
      state.dimensions.height,
      state.rotation
    );

    const edges = config.projection.getBoxEdges();
    const faces = config.projection.getBoxFaces();

    // Draw wireframe and faces
    config.canvas.drawCompleteBox(ctx, {
      vertices: vertices,
      edges: edges,
      faces: faces,
      centerX: config.canvasElement.width / 2,
      centerY: config.canvasElement.height / 2
    });
  }

  /**
   * Renders the net unfolding view using Phase 3
   * 
   * @private
   */
  function renderNetView() {
    config.net.drawCompleteNet(ctx, {
      length: state.dimensions.length,
      width: state.dimensions.width,
      height: state.dimensions.height,
      animationProgress: state.animationProgress,
      startX: 50,
      startY: 50,
      pixelsPerCm: 20
    });
  }

  /**
   * Complete render cycle: update and draw
   * 
   * @param {number} deltaTime - Time since last frame in milliseconds
   * @returns {object} Render result with timing and stats
   */
  function render(deltaTime = 16) {
    // Update animation
    updateAnimation(deltaTime);

    // Render frame
    const result = renderFrame();

    return {
      ...result,
      stats: {
        frameCount: stats.totalFrames,
        averageRenderTime: stats.averageRenderTime.toFixed(2),
        lastRenderTime: stats.lastRenderTime.toFixed(2)
      }
    };
  }

  /**
   * Gets current application state snapshot
   * 
   * @returns {object} Current state
   */
  function getState() {
    return {
      ...state,
      stats: {
        totalFrames: stats.totalFrames,
        averageRenderTime: stats.averageRenderTime
      }
    };
  }

  /**
   * Resets application to default state
   * 
   * @returns {object} { success: boolean }
   */
  function reset() {
    state.dimensions = {
      length: 6,
      width: 4,
      height: 3
    };
    state.mode = '3d';
    state.animating = false;
    state.animationProgress = 0;
    state.rotation = 0;
    state.lastError = null;

    return { success: true };
  }

  // Return public API
  return {
    updateState,
    validateState,
    calculateGeometry,
    updateAnimation,
    renderFrame,
    render,
    getState,
    reset
  };
}

/**
 * Creates application performance monitor
 * 
 * Purpose: Tracks and analyzes performance metrics
 * Helpful for identifying bottlenecks in rendering
 * 
 * @param {object} app - Application integrator instance
 * @returns {object} Performance monitor with reporting
 */
function createPerformanceMonitor(app) {
  const samples = [];
  const maxSamples = 300; // Track last 5 seconds at 60fps

  return {
    /**
     * Record a render sample
     */
    recordSample(renderTime) {
      samples.push({
        time: Date.now(),
        renderTime: renderTime
      });

      // Keep only recent samples
      if (samples.length > maxSamples) {
        samples.shift();
      }
    },

    /**
     * Get performance report
     */
    getReport() {
      if (samples.length === 0) {
        return {
          fps: 0,
          minRenderTime: 0,
          maxRenderTime: 0,
          avgRenderTime: 0,
          sampleCount: 0
        };
      }

      const renderTimes = samples.map(s => s.renderTime);
      const avgRenderTime = renderTimes.reduce((a, b) => a + b) / renderTimes.length;
      const fps = 1000 / avgRenderTime;

      return {
        fps: fps.toFixed(1),
        minRenderTime: Math.min(...renderTimes).toFixed(2),
        maxRenderTime: Math.max(...renderTimes).toFixed(2),
        avgRenderTime: avgRenderTime.toFixed(2),
        sampleCount: samples.length
      };
    },

    /**
     * Reset performance data
     */
    reset() {
      samples.length = 0;
    }
  };
}

/**
 * Creates an end-to-end workflow runner for testing
 * 
 * Purpose: Simulates complete user workflows through the application
 * Validates that all modules work together correctly
 * 
 * @param {object} app - Application integrator instance
 * @returns {object} Workflow engine
 */
function createWorkflowEngine(app) {
  const workflows = {};

  /**
   * Define and execute a workflow
   * 
   * @param {string} name - Workflow name
   * @param {array} steps - Array of action objects
   * @returns {object} Workflow execution result
   */
  function executeWorkflow(name, steps) {
    const results = [];
    const startTime = Date.now();

    try {
      for (const step of steps) {
        const stepResult = {
          action: step.action,
          success: false,
          error: null,
          data: null
        };

        switch (step.action) {
          case 'updateDimension':
            const updateResult = app.updateState({
              dimension: step.dimension,
              value: step.value
            });
            stepResult.success = updateResult.success;
            stepResult.error = updateResult.error;
            break;

          case 'switchMode':
            const modeResult = app.updateState({
              mode: step.mode
            });
            stepResult.success = modeResult.success;
            stepResult.error = modeResult.error;
            break;

          case 'startAnimation':
            const animResult = app.updateState({
              animating: true
            });
            stepResult.success = animResult.success;
            stepResult.error = animResult.error;
            break;

          case 'stopAnimation':
            const stopResult = app.updateState({
              animating: false
            });
            stepResult.success = stopResult.success;
            stepResult.error = stopResult.error;
            break;

          case 'render':
            const renderResult = app.render(step.deltaTime || 16);
            stepResult.success = renderResult.success;
            stepResult.error = renderResult.error;
            break;

          case 'calculateGeometry':
            const geomResult = app.calculateGeometry();
            stepResult.success = geomResult.success;
            stepResult.data = geomResult.geometry;
            stepResult.error = geomResult.error;
            break;

          case 'validateState':
            const validation = app.validateState();
            stepResult.success = validation.valid;
            stepResult.error = validation.error;
            break;

          case 'reset':
            const resetResult = app.reset();
            stepResult.success = resetResult.success;
            break;

          default:
            stepResult.error = `Unknown action: ${step.action}`;
        }

        results.push(stepResult);

        // Stop on first error if workflow requires
        if (!stepResult.success && step.stopOnError) {
          break;
        }
      }

      const duration = Date.now() - startTime;

      return {
        success: true,
        workflowName: name,
        stepsCompleted: results.length,
        steps: results,
        duration: duration,
        allSuccess: results.every(r => r.success)
      };
    } catch (error) {
      return {
        success: false,
        workflowName: name,
        error: error.message
      };
    }
  }

  return {
    executeWorkflow
  };
}

// Export all functions
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    createAppIntegrator,
    createPerformanceMonitor,
    createWorkflowEngine
  };
}
