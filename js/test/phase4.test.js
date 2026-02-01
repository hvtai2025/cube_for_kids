/**
 * PHASE 4 UNIT TESTS - User Interaction Handler
 * 
 * Testing Strategy:
 * - Comprehensive coverage of all interaction handlers
 * - Validation of user input (boundary testing, type checking)
 * - Event callback mechanisms
 * - State management and consistency
 * - Error handling for invalid inputs
 * 
 * Test Organization:
 * Suite 1: Dimension Validation (validateDimension)
 * Suite 2: Slider Validation (validateSliderValue)
 * Suite 3: Slider Handler Creation and Events
 * Suite 4: Mode Toggle Handler
 * Suite 5: Animation Toggle Handler
 * Suite 6: Reset Button Handler
 * Suite 7: Interaction State Tracking
 * Suite 8: Batch Dimension Updates
 * Suite 9: Preset Selector
 * Suite 10: Integration & Edge Cases
 */

// Import interaction handler functions
const {
  validateDimension,
  validateSliderValue,
  createSliderHandler,
  createModeToggle,
  createAnimationToggle,
  createResetButton,
  getInteractionState,
  createBatchDimensionUpdate,
  createPresetSelector
} = require('../controllers/interaction-handler.js');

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
  console.log('PHASE 4 TEST SUMMARY');
  console.log('='.repeat(70));
  console.log(`✓ Tests Passed: ${passCount}`);
  console.log(`✗ Tests Failed: ${failCount}`);
  console.log(`Total Tests: ${testCount}`);
  console.log('='.repeat(70));

  if (failCount === 0) {
    console.log('\n✓ ALL TESTS PASSED! Phase 4 User Interaction Handler is working correctly.');
  }
}

// ============================================================
// SUITE 1: DIMENSION VALIDATION
// ============================================================

testSuite('TEST SUITE 1: Dimension Validation (validateDimension)');

// Basic valid dimensions
const validDim1 = validateDimension(5);
assert(validDim1.valid === true, 'Valid dimension 5 returns valid: true');
assert(validDim1.error === null, 'Valid dimension has no error');

const validDim2 = validateDimension(10, 0.5, 20);
assert(validDim2.valid === true, 'Dimension 10 within range 0.5-20 is valid');

// Boundary testing
const minBound = validateDimension(0.1);
assert(minBound.valid === true, 'Dimension at minimum boundary (0.1) is valid');

const maxBound = validateDimension(20);
assert(maxBound.valid === true, 'Dimension at maximum boundary (20) is valid');

// Invalid: negative
const negDim = validateDimension(-5);
assert(negDim.valid === false, 'Negative dimension is invalid');
assert(negDim.error !== null, 'Negative dimension returns error message');

// Invalid: zero
const zeroDim = validateDimension(0);
assert(zeroDim.valid === false, 'Zero dimension is invalid');

// Invalid: exceeds max
const exceedMax = validateDimension(25);
assert(exceedMax.valid === false, 'Dimension exceeding max is invalid');

// Invalid: type checking
const stringDim = validateDimension('5');
assert(stringDim.valid === false, 'String input is invalid');

const nanDim = validateDimension(NaN);
assert(nanDim.valid === false, 'NaN is invalid');

// Custom ranges
const customRange = validateDimension(15, 10, 20);
assert(customRange.valid === true, 'Dimension within custom range is valid');

const customRangeFail = validateDimension(5, 10, 20);
assert(customRangeFail.valid === false, 'Dimension below custom range is invalid');

// ============================================================
// SUITE 2: SLIDER VALIDATION
// ============================================================

testSuite('TEST SUITE 2: Slider Validation (validateSliderValue)');

// Valid slider values
const sliderValid = validateSliderValue(5);
assert(sliderValid.valid === true, 'Slider value 5 is valid');

const sliderValid2 = validateSliderValue(0.5);
assert(sliderValid2.valid === true, 'Slider minimum value 0.5 is valid');

const sliderValid3 = validateSliderValue(20);
assert(sliderValid3.valid === true, 'Slider maximum value 20 is valid');

// String input coercion
const sliderString = validateSliderValue('8');
assert(sliderString.valid === true, 'String number "8" is coerced and valid');

const sliderFloat = validateSliderValue('7.5');
assert(sliderFloat.valid === true, 'String float "7.5" is coerced and valid');

// Invalid slider values
const sliderNeg = validateSliderValue(-1);
assert(sliderNeg.valid === false, 'Negative slider value is invalid');

const sliderTooHigh = validateSliderValue(21);
assert(sliderTooHigh.valid === false, 'Slider value > 20 is invalid');

const sliderBadString = validateSliderValue('not-a-number');
assert(sliderBadString.valid === false, 'Invalid string is caught during coercion');

// ============================================================
// SUITE 3: SLIDER HANDLER CREATION AND EVENTS
// ============================================================

testSuite('TEST SUITE 3: Slider Handler Creation and Events');

// Valid handler creation
let lengthValue = null;
const lengthHandler = createSliderHandler('length', (update) => {
  lengthValue = update.value;
});
assert(typeof lengthHandler === 'function', 'Slider handler is a function');

// Handler event processing
const result1 = lengthHandler(8);
assert(result1.success === true, 'Valid slider input returns success: true');
assert(result1.value === 8, 'Handler captures the new value');
assert(lengthValue === 8, 'Callback updates external state');

// Invalid dimension name
let errorThrown1 = false;
try {
  createSliderHandler('invalid', () => {});
} catch (e) {
  errorThrown1 = true;
  assert(true, 'Invalid dimension name throws error');
}

// Missing callback
let errorThrown2 = false;
try {
  createSliderHandler('length', null);
} catch (e) {
  errorThrown2 = true;
  assert(true, 'Missing callback throws error');
}

// Invalid slider value through handler
const badInput = lengthHandler(-5);
assert(badInput.success === false, 'Invalid value through handler returns success: false');
assert(badInput.error !== null, 'Invalid value returns error message');

// Test all three dimensions
const widthHandler = createSliderHandler('width', () => {});
const heightHandler = createSliderHandler('height', () => {});
assert(typeof widthHandler === 'function', 'Width slider handler created');
assert(typeof heightHandler === 'function', 'Height slider handler created');

// Value rounding to 0.5 increments
const roundResult = lengthHandler(7.3);
assert(roundResult.value === 7.5, 'Slider value rounds to 0.5 increments');

// ============================================================
// SUITE 4: MODE TOGGLE HANDLER
// ============================================================

testSuite('TEST SUITE 4: Mode Toggle Handler');

let currentMode = null;
const modeToggle = createModeToggle((update) => {
  currentMode = update.mode;
});

// Valid mode switch
const modeResult1 = modeToggle('3d');
assert(modeResult1.success === true, 'Switching to 3d mode succeeds');
assert(currentMode === '3d', 'Mode toggle callback updates state');

// Switch to net mode
const modeResult2 = modeToggle('net');
assert(modeResult2.success === true, 'Switching to net mode succeeds');
assert(currentMode === 'net', 'Mode can be changed from 3d to net');

// Invalid mode
const badMode = modeToggle('invalid');
assert(badMode.success === false, 'Invalid mode returns success: false');
assert(badMode.error !== null, 'Invalid mode returns error message');

// Missing callback
let modeErrorThrown = false;
try {
  createModeToggle(null);
} catch (e) {
  modeErrorThrown = true;
  assert(true, 'Missing callback in mode toggle throws error');
}

// ============================================================
// SUITE 5: ANIMATION TOGGLE HANDLER
// ============================================================

testSuite('TEST SUITE 5: Animation Toggle Handler');

let isAnimating = false;
const animToggle = createAnimationToggle((update) => {
  isAnimating = update.animating;
});

// Start animation
const animResult1 = animToggle(true);
assert(animResult1.success === true, 'Starting animation succeeds');
assert(isAnimating === true, 'Animation state updated to true');

// Stop animation
const animResult2 = animToggle(false);
assert(animResult2.success === true, 'Stopping animation succeeds');
assert(isAnimating === false, 'Animation state updated to false');

// Invalid input (not boolean)
const badAnim = animToggle('true');
assert(badAnim.success === false, 'String input to animation toggle fails');

const badAnim2 = animToggle(1);
assert(badAnim2.success === false, 'Number input to animation toggle fails');

// Missing callback
let animErrorThrown = false;
try {
  createAnimationToggle(null);
} catch (e) {
  animErrorThrown = true;
  assert(true, 'Missing callback in animation toggle throws error');
}

// ============================================================
// SUITE 6: RESET BUTTON HANDLER
// ============================================================

testSuite('TEST SUITE 6: Reset Button Handler');

const defaults = { length: 6, width: 4, height: 3 };
let resetState = null;
const resetHandler = createResetButton(defaults, (update) => {
  resetState = update;
});

// Successful reset
const resetResult = resetHandler();
assert(resetResult.success === true, 'Reset button succeeds');
assert(resetState.length === 6, 'Reset applies default length');
assert(resetState.width === 4, 'Reset applies default width');
assert(resetState.height === 3, 'Reset applies default height');

// Invalid defaults object
let resetErrorThrown1 = false;
try {
  createResetButton(null, () => {});
} catch (e) {
  resetErrorThrown1 = true;
  assert(true, 'Null defaults throws error');
}

// Missing callback
let resetErrorThrown2 = false;
try {
  createResetButton(defaults, null);
} catch (e) {
  resetErrorThrown2 = true;
  assert(true, 'Missing callback throws error');
}

// ============================================================
// SUITE 7: INTERACTION STATE TRACKING
// ============================================================

testSuite('TEST SUITE 7: Interaction State Tracking');

const appState = {
  length: 6,
  width: 4,
  height: 3,
  mode: 'net',
  animating: true
};

const state1 = getInteractionState(appState);
assert(state1.valid === true, 'Interaction state tracking returns valid: true');
assert(state1.currentDimensions.length === 6, 'State captures current length');
assert(state1.currentDimensions.width === 4, 'State captures current width');
assert(state1.currentDimensions.height === 3, 'State captures current height');
assert(state1.currentMode === 'net', 'State captures current mode');
assert(state1.isAnimating === true, 'State captures animation status');
assert(typeof state1.timestamp === 'number', 'State includes timestamp');

// Invalid state object
const badState = getInteractionState(null);
assert(badState.valid === false, 'Null state returns valid: false');
assert(badState.error !== null, 'Null state returns error');

// Partial state object
const partialState = { length: 5 };
const state2 = getInteractionState(partialState);
assert(state2.valid === true, 'Partial state is valid');
assert(state2.currentDimensions.width === 0, 'Missing properties default to 0');

// ============================================================
// SUITE 8: BATCH DIMENSION UPDATES
// ============================================================

testSuite('TEST SUITE 8: Batch Dimension Updates');

let batchUpdateState = null;
const batchUpdate = (update) => {
  batchUpdateState = update;
};

// Valid batch update
const batch1 = createBatchDimensionUpdate(
  { length: 5, width: 5, height: 5 },
  batchUpdate
);
assert(batch1.success === true, 'Valid batch update succeeds');
assert(batchUpdateState.length === 5, 'Batch update applies length');
assert(batchUpdateState.height === 5, 'Batch update applies height');

// Invalid one dimension fails entire batch
const batch2 = createBatchDimensionUpdate(
  { length: 5, width: -2, height: 5 },
  batchUpdate
);
assert(batch2.success === false, 'Batch with invalid dimension fails');
assert(batch2.error !== null, 'Batch failure includes error message');

// All dimensions at boundaries
const batch3 = createBatchDimensionUpdate(
  { length: 0.1, width: 10, height: 20 },
  batchUpdate
);
assert(batch3.success === true, 'Batch with boundary values succeeds');

// Missing callback
let batchErrorThrown = false;
try {
  createBatchDimensionUpdate({ length: 5, width: 5, height: 5 }, null);
} catch (e) {
  batchErrorThrown = true;
  assert(true, 'Missing callback throws error');
}

// ============================================================
// SUITE 9: PRESET SELECTOR
// ============================================================

testSuite('TEST SUITE 9: Preset Selector');

// Cube preset
let presetState = null;
const cubeResult = createPresetSelector('cube', (update) => {
  presetState = update;
});
assert(cubeResult.success === true, 'Cube preset succeeds');
assert(presetState.length === 5, 'Cube preset sets length to 5');
assert(presetState.width === 5, 'Cube preset sets all dimensions equal');

// Tall preset
const tallResult = createPresetSelector('tall', (update) => {
  presetState = update;
});
assert(tallResult.success === true, 'Tall preset succeeds');
assert(presetState.height === 8, 'Tall preset has height of 8');

// Wide preset
const wideResult = createPresetSelector('wide', (update) => {
  presetState = update;
});
assert(wideResult.success === true, 'Wide preset succeeds');
assert(presetState.length === 8, 'Wide preset has length of 8');

// Thin preset
const thinResult = createPresetSelector('thin', (update) => {
  presetState = update;
});
assert(thinResult.success === true, 'Thin preset succeeds');
assert(presetState.height === 1.5, 'Thin preset has minimal height');

// Invalid preset
const badPreset = createPresetSelector('invalid', () => {});
assert(badPreset.success === false, 'Invalid preset name fails');
assert(badPreset.error !== null, 'Invalid preset returns error');

// Missing callback in preset
let presetErrorThrown = false;
try {
  createPresetSelector('cube', null);
} catch (e) {
  presetErrorThrown = true;
  assert(true, 'Missing callback in preset throws error');
}

// ============================================================
// SUITE 10: INTEGRATION & EDGE CASES
// ============================================================

testSuite('TEST SUITE 10: Integration & Edge Cases');

// Simulate user workflow: adjust dimensions, toggle mode, start animation
let workflow = {
  length: 6, width: 4, height: 3, mode: '3d', animating: false
};

// Step 1: User adjusts length slider
const workflowLen = createSliderHandler('length', (update) => {
  workflow.length = update.value;
});
workflowLen(8);
assert(workflow.length === 8, 'Workflow: slider updates dimension');

// Step 2: User switches to net view
const workflowMode = createModeToggle((update) => {
  workflow.mode = update.mode;
});
workflowMode('net');
assert(workflow.mode === 'net', 'Workflow: mode toggle works');

// Step 3: User starts animation
const workflowAnim = createAnimationToggle((update) => {
  workflow.animating = update.animating;
});
workflowAnim(true);
assert(workflow.animating === true, 'Workflow: animation toggle works');

// Step 4: Check final state
const finalState = getInteractionState(workflow);
assert(finalState.currentDimensions.length === 8, 'Final state reflects slider change');
assert(finalState.currentMode === 'net', 'Final state reflects mode change');
assert(finalState.isAnimating === true, 'Final state reflects animation change');

// Edge case: Very small dimensions
const smallDim = validateDimension(0.1);
assert(smallDim.valid === true, 'Very small dimension (0.1) is valid');

// Edge case: Very large dimensions
const largeDim = validateDimension(20);
assert(largeDim.valid === true, 'Maximum dimension (20) is valid');

// Edge case: Multiple rapid mode switches
let modeSwitch = 0;
const rapidToggle = createModeToggle((update) => {
  modeSwitch++;
});
rapidToggle('3d');
rapidToggle('net');
rapidToggle('3d');
assert(modeSwitch === 3, 'Multiple rapid mode switches processed');

// Edge case: Handler persistence
const persistentHandler = createSliderHandler('length', () => {});
const persist1 = persistentHandler(5);
const persist2 = persistentHandler(10);
assert(persist1.value === 5, 'First call maintains value');
assert(persist2.value === 10, 'Handler state persists across calls');

// ============================================================
// SUMMARY
// ============================================================

testComplete();
