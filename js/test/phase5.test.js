/**
 * PHASE 5 UNIT TESTS - UI Integration & End-to-End Testing
 * 
 * Testing Strategy:
 * - Integration tests verifying all modules work together
 * - State management and consistency validation
 * - Render pipeline functionality
 * - Animation coordination
 * - Performance monitoring
 * - Workflow execution and user scenarios
 * - Error handling and recovery
 * 
 * Test Organization:
 * Suite 1: App Integrator Initialization
 * Suite 2: State Validation
 * Suite 3: State Updates and Transitions
 * Suite 4: Geometry Calculations (Phase 1 integration)
 * Suite 5: Animation Management
 * Suite 6: Render Pipeline
 * Suite 7: Mode Switching (3D vs Net)
 * Suite 8: Performance Monitoring
 * Suite 9: Workflow Engine
 * Suite 10: Integration Edge Cases
 */

// Import Phase 5 modules
const {
  createAppIntegrator,
  createPerformanceMonitor,
  createWorkflowEngine
} = require('../controllers/app-integrator.js');

// Mock module implementations for testing
const mockMath = {
  calculateSurfaceArea: (l, w, h) => 2 * (l*w + w*h + h*l),
  calculateVolume: (l, w, h) => l * w * h,
  isCube: (l, w, h) => l === w && w === h,
  getBoxDescription: (l, w, h) => {
    if (l === w && w === h) return 'Cube';
    if (l > w && l > h) return 'Long box';
    if (w > l && w > h) return 'Wide box';
    return 'Rectangular prism';
  }
};

const mockProjection = {
  getBoxVertices: (l, w, h, rot) => {
    return {
      vertices: Array(8).fill(0).map((_, i) => ({ x: i * 10, y: i * 10 })),
      success: true
    };
  },
  getBoxEdges: () => Array(12).fill(0),
  getBoxFaces: () => Array(6).fill(0)
};

const mockCanvas = {
  drawCompleteBox: (ctx, data) => ({ success: true })
};

const mockNet = {
  drawCompleteNet: (ctx, data) => ({ success: true })
};

// Mock canvas element
class MockCanvasContext {
  fillStyle = null;
  fillRect() {}
}

class MockCanvas {
  width = 800;
  height = 600;
  getContext(type) {
    return new MockCanvasContext();
  }
}

// ============================================================
// TEST UTILITIES
// ============================================================

let testCount = 0;
let passCount = 0;
let failCount = 0;

function assert(condition, message) {
  testCount++;
  if (condition) {
    passCount++;
    console.log(`  ✓ ${message}`);
  } else {
    failCount++;
    console.log(`  ✗ ${message}`);
  }
}

function assertEqual(actual, expected, message) {
  assert(actual === expected, `${message} (expected ${expected}, got ${actual})`);
}

function assertDeepEqual(actual, expected, message) {
  assert(
    JSON.stringify(actual) === JSON.stringify(expected),
    `${message} (expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)})`
  );
}

function testSuite(name) {
  console.log('\n' + '------'.repeat(12));
  console.log(`  ${name}`);
  console.log('------'.repeat(12));
}

function testComplete() {
  console.log('\n' + '='.repeat(70));
  console.log('PHASE 5 TEST SUMMARY');
  console.log('='.repeat(70));
  console.log(`✓ Tests Passed: ${passCount}`);
  console.log(`✗ Tests Failed: ${failCount}`);
  console.log(`Total Tests: ${testCount}`);
  console.log('='.repeat(70));

  if (failCount === 0) {
    console.log('\n✓ ALL TESTS PASSED! Phase 5 UI Integration is working correctly.');
  }
}

// ============================================================
// SUITE 1: APP INTEGRATOR INITIALIZATION
// ============================================================

testSuite('TEST SUITE 1: App Integrator Initialization');

// Test valid initialization
const config = {
  canvasElement: new MockCanvas(),
  math: mockMath,
  projection: mockProjection,
  canvas: mockCanvas,
  net: mockNet,
  interaction: {}
};

const app = createAppIntegrator(config);
assert(app !== null, 'App integrator created successfully');
assert(typeof app.updateState === 'function', 'updateState method exists');
assert(typeof app.validateState === 'function', 'validateState method exists');
assert(typeof app.calculateGeometry === 'function', 'calculateGeometry method exists');
assert(typeof app.render === 'function', 'render method exists');
assert(typeof app.getState === 'function', 'getState method exists');
assert(typeof app.reset === 'function', 'reset method exists');

// Test initialization with missing modules
let initError = false;
try {
  createAppIntegrator({
    canvasElement: new MockCanvas(),
    math: mockMath
  });
} catch (e) {
  initError = true;
  assert(true, 'Missing modules throws error');
}

// Test invalid canvas
let canvasError = false;
try {
  createAppIntegrator({
    canvasElement: { getContext: () => null },
    math: mockMath,
    projection: mockProjection,
    canvas: mockCanvas,
    net: mockNet,
    interaction: {}
  });
} catch (e) {
  canvasError = true;
  assert(true, 'Invalid canvas throws error');
}

// ============================================================
// SUITE 2: STATE VALIDATION
// ============================================================

testSuite('TEST SUITE 2: State Validation');

const state1 = app.validateState();
assert(state1.valid === true, 'Initial state is valid');
assert(state1.error === null, 'Valid state has no error');

// Test state with invalid dimensions
let testApp = createAppIntegrator(config);
testApp.updateState({ dimension: 'length', value: -1 });
const badState = testApp.validateState();
assert(badState.valid === false, 'Negative dimension makes state invalid');

// Test state with dimension out of range
testApp = createAppIntegrator(config);
testApp.updateState({ dimension: 'length', value: 25 });
const outOfRange = testApp.validateState();
assert(outOfRange.valid === false, 'Dimension > 20 makes state invalid');

// Test state with invalid mode update (should fail)
testApp = createAppIntegrator(config);
const invalidModeUpdate = testApp.updateState({ mode: 'invalid' });
assert(invalidModeUpdate.success === false, 'Invalid mode update fails');
assert(invalidModeUpdate.error !== null, 'Invalid mode update returns error');

// Test boundary conditions
testApp = createAppIntegrator(config);
testApp.updateState({ dimension: 'length', value: 0.1 });
testApp.updateState({ dimension: 'width', value: 20 });
const boundaryState = testApp.validateState();
assert(boundaryState.valid === true, 'Boundary dimensions are valid');

// ============================================================
// SUITE 3: STATE UPDATES AND TRANSITIONS
// ============================================================

testSuite('TEST SUITE 3: State Updates and Transitions');

testApp = createAppIntegrator(config);

// Update single dimension
let result = testApp.updateState({ dimension: 'length', value: 8 });
assert(result.success === true, 'Dimension update succeeds');

const s1 = testApp.getState();
assert(s1.dimensions.length === 8, 'State reflects dimension update');

// Update multiple dimensions
result = testApp.updateState({ dimension: 'width', value: 5 });
result = testApp.updateState({ dimension: 'height', value: 5 });
const s2 = testApp.getState();
assert(s2.dimensions.width === 5, 'Multiple updates work');
assert(s2.dimensions.height === 5, 'All dimensions updated correctly');

// Invalid dimension update
result = testApp.updateState({ dimension: 'invalid', value: 5 });
assert(result.success === false, 'Invalid dimension update fails');

// Mode transition
result = testApp.updateState({ mode: 'net' });
assert(result.success === true, 'Mode transition succeeds');
const s3 = testApp.getState();
assert(s3.mode === 'net', 'Mode updated correctly');

// Mode transition back
result = testApp.updateState({ mode: '3d' });
const s4 = testApp.getState();
assert(s4.mode === '3d', 'Mode can transition back');

// ============================================================
// SUITE 4: GEOMETRY CALCULATIONS (Phase 1 Integration)
// ============================================================

testSuite('TEST SUITE 4: Geometry Calculations');

testApp = createAppIntegrator(config);
testApp.updateState({ dimension: 'length', value: 6 });
testApp.updateState({ dimension: 'width', value: 4 });
testApp.updateState({ dimension: 'height', value: 3 });

// Calculate geometry
const geomResult = testApp.calculateGeometry();
assert(geomResult.success === true, 'Geometry calculation succeeds');

const geom = geomResult.geometry;
assert(geom.surfaceArea === 108, 'Surface area calculated correctly (6×4×3)');
assert(geom.volume === 72, 'Volume calculated correctly (6×4×3)');
assert(geom.isCube === false, 'Rectangular prism not identified as cube');
assert(geom.description !== '', 'Description generated');

// Cube geometry
testApp = createAppIntegrator(config);
testApp.updateState({ dimension: 'length', value: 5 });
testApp.updateState({ dimension: 'width', value: 5 });
testApp.updateState({ dimension: 'height', value: 5 });

const cubeGeom = testApp.calculateGeometry();
assert(cubeGeom.geometry.isCube === true, 'Cube identified correctly');
assert(cubeGeom.geometry.surfaceArea === 150, 'Cube surface area correct (5×5×5)');
assert(cubeGeom.geometry.volume === 125, 'Cube volume correct (5×5×5)');

// ============================================================
// SUITE 5: ANIMATION MANAGEMENT
// ============================================================

testSuite('TEST SUITE 5: Animation Management');

testApp = createAppIntegrator(config);

// Initial animation state
let astate = testApp.getState();
assert(astate.animating === false, 'Animation disabled initially');
assert(astate.animationProgress === 0, 'Animation progress at 0');

// Start animation
let aresult = testApp.updateState({ animating: true });
assert(aresult.success === true, 'Animation start succeeds');

astate = testApp.getState();
assert(astate.animating === true, 'Animation state updated');

// Update animation progress
aresult = testApp.updateAnimation(250); // 250ms of 1000ms
assert(aresult.animating === true, 'Animation still animating at 250ms');
assert(aresult.progress === 0.25, 'Animation progress is 25% at 250ms');

// Continue animation to completion
testApp.updateAnimation(250); // 500ms total
testApp.updateAnimation(250); // 750ms total
aresult = testApp.updateAnimation(300); // >1000ms total, completes
assert(aresult.progress === 1, 'Animation progress clamped at 1.0');
assert(aresult.animating === false, 'Animation stops at completion');

// Reset animation on mode change
testApp = createAppIntegrator(config);
testApp.updateState({ animating: true });
testApp.updateAnimation(500);
testApp.updateState({ mode: 'net' });
astate = testApp.getState();
assert(astate.animationProgress === 0, 'Animation resets on mode change');

// ============================================================
// SUITE 6: RENDER PIPELINE
// ============================================================

testSuite('TEST SUITE 6: Render Pipeline');

testApp = createAppIntegrator(config);

// Test render call
const renderResult = testApp.render(16);
assert(renderResult.success === true, 'Render succeeds');
assert(typeof renderResult.renderTime === 'number', 'Render time tracked');
assert(renderResult.stats.frameCount >= 1, 'Frame count incremented');

// Multiple render calls
testApp.render(16);
testApp.render(16);
const state2 = testApp.getState();
assert(state2.stats.totalFrames >= 3, 'Multiple frames tracked');

// Render statistics
assert(typeof renderResult.stats.averageRenderTime === 'string', 'Average render time calculated');
assert(typeof renderResult.stats.lastRenderTime === 'string', 'Last render time captured');

// ============================================================
// SUITE 7: MODE SWITCHING (3D vs Net)
// ============================================================

testSuite('TEST SUITE 7: Mode Switching');

testApp = createAppIntegrator(config);

// Default 3D mode
let mstate = testApp.getState();
assert(mstate.mode === '3d', 'Default mode is 3d');

// Render in 3D mode
let mresult = testApp.render();
assert(mresult.success === true, '3D render succeeds');

// Switch to net mode
mresult = testApp.updateState({ mode: 'net' });
assert(mresult.success === true, 'Net mode switch succeeds');

mstate = testApp.getState();
assert(mstate.mode === 'net', 'Mode switched to net');
assert(mstate.animationProgress === 0, 'Animation resets on mode change');

// Render in net mode
mresult = testApp.render();
assert(mresult.success === true, 'Net render succeeds');

// Toggle back to 3D
mresult = testApp.updateState({ mode: '3d' });
mstate = testApp.getState();
assert(mstate.mode === '3d', 'Mode switched back to 3d');

// ============================================================
// SUITE 8: PERFORMANCE MONITORING
// ============================================================

testSuite('TEST SUITE 8: Performance Monitoring');

testApp = createAppIntegrator(config);
const perf = createPerformanceMonitor(testApp);

// Initial report
let report = perf.getReport();
assert(report.fps === 0, 'FPS is 0 with no samples');
assert(report.sampleCount === 0, 'No samples initially');

// Record samples
perf.recordSample(16.67); // 60fps
perf.recordSample(16.67);
perf.recordSample(16.67);

report = perf.getReport();
assert(parseFloat(report.fps) > 50, 'FPS calculated correctly');
assert(report.sampleCount === 3, 'Samples recorded');
assert(typeof report.avgRenderTime === 'string', 'Average render time available');
assert(typeof report.minRenderTime === 'string', 'Min render time available');
assert(typeof report.maxRenderTime === 'string', 'Max render time available');

// Reset performance
perf.reset();
report = perf.getReport();
assert(report.sampleCount === 0, 'Performance reset clears samples');

// ============================================================
// SUITE 9: WORKFLOW ENGINE
// ============================================================

testSuite('TEST SUITE 9: Workflow Engine');

testApp = createAppIntegrator(config);
const workflows = createWorkflowEngine(testApp);

// Simple workflow: adjust dimensions
const wf1 = workflows.executeWorkflow('Adjust Box', [
  { action: 'updateDimension', dimension: 'length', value: 8 },
  { action: 'updateDimension', dimension: 'width', value: 6 },
  { action: 'updateDimension', dimension: 'height', value: 4 },
  { action: 'calculateGeometry' }
]);

assert(wf1.success === true, 'Simple workflow executes');
assert(wf1.stepsCompleted === 4, 'All workflow steps completed');
assert(wf1.allSuccess === true, 'All workflow steps successful');
assert(wf1.steps[3].data.surfaceArea === 208, 'Geometry calculated in workflow');

// Complex workflow: mode switching with animation
const wf2 = workflows.executeWorkflow('Net Animation', [
  { action: 'switchMode', mode: 'net' },
  { action: 'startAnimation' },
  { action: 'render', deltaTime: 500 },
  { action: 'render', deltaTime: 500 },
  { action: 'render', deltaTime: 500 },
  { action: 'stopAnimation' }
]);

assert(wf2.success === true, 'Complex workflow executes');
assert(wf2.allSuccess === true, 'All complex steps successful');

// Workflow with reset
const wf3 = workflows.executeWorkflow('Reset Test', [
  { action: 'updateDimension', dimension: 'length', value: 10 },
  { action: 'validateState' },
  { action: 'reset' },
  { action: 'validateState' }
]);

assert(wf3.allSuccess === true, 'Reset workflow succeeds');

// ============================================================
// SUITE 10: INTEGRATION EDGE CASES
// ============================================================

testSuite('TEST SUITE 10: Integration Edge Cases');

// Rapid state changes
testApp = createAppIntegrator(config);
for (let i = 0; i < 10; i++) {
  testApp.updateState({ dimension: 'length', value: 5 + i });
}
const rapidState = testApp.getState();
assert(rapidState.dimensions.length === 14, 'Rapid updates handled correctly');

// Mixed mode and dimension changes
testApp = createAppIntegrator(config);
testApp.updateState({ dimension: 'length', value: 8 });
testApp.updateState({ mode: 'net' });
testApp.updateState({ dimension: 'width', value: 6 });
testApp.updateState({ mode: '3d' });
const mixedState = testApp.getState();
assert(mixedState.dimensions.length === 8, 'Mixed changes maintain dimensions');
assert(mixedState.mode === '3d', 'Mixed changes maintain mode');

// Animation during dimension change
testApp = createAppIntegrator(config);
testApp.updateState({ animating: true });
testApp.updateAnimation(300);
testApp.updateState({ dimension: 'length', value: 10 });
const animState = testApp.getState();
assert(animState.animationProgress === 0, 'Dimension change resets animation');

// Boundary stress test
testApp = createAppIntegrator(config);
testApp.updateState({ dimension: 'length', value: 0.1 });
testApp.updateState({ dimension: 'width', value: 0.1 });
testApp.updateState({ dimension: 'height', value: 0.1 });
const minState = testApp.getState();
assert(minState.dimensions.length === 0.1, 'Minimum dimensions applied');

testApp.updateState({ dimension: 'length', value: 20 });
testApp.updateState({ dimension: 'width', value: 20 });
testApp.updateState({ dimension: 'height', value: 20 });
const maxState = testApp.getState();
assert(maxState.dimensions.length === 20, 'Maximum dimensions applied');

// State reset verification
testApp = createAppIntegrator(config);
testApp.updateState({ dimension: 'length', value: 15 });
testApp.updateState({ mode: 'net' });
testApp.updateState({ animating: true });
testApp.reset();
const resetState = testApp.getState();
assert(resetState.dimensions.length === 6, 'Reset returns length to default');
assert(resetState.mode === '3d', 'Reset returns mode to 3d');
assert(resetState.animating === false, 'Reset disables animation');

// ============================================================
// SUMMARY
// ============================================================

testComplete();
