/**
 * PHASE3.TEST.JS - Unit Tests for Net Visualization Module
 * 
 * Tests for:
 * - js/rendering/net-renderer.js (Unfolded net visualization)
 * 
 * Run with: node js/test/phase3.test.js
 */

// ============================================================================
// LOAD MODULE TO TEST
// ============================================================================

const netRenderer = require('../rendering/net-renderer.js');

// ============================================================================
// TEST FRAMEWORK
// ============================================================================

let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
  if (!condition) {
    console.error(`  ✗ FAILED: ${message}`);
    testsFailed++;
  } else {
    console.log(`  ✓ ${message}`);
    testsPassed++;
  }
}

function assertAlmostEqual(actual, expected, tolerance = 0.01, message) {
  const diff = Math.abs(actual - expected);
  if (diff > tolerance) {
    console.error(`  ✗ FAILED: ${message} (expected ${expected}, got ${actual})`);
    testsFailed++;
  } else {
    console.log(`  ✓ ${message}`);
    testsPassed++;
  }
}

function assertObjectHasProperty(obj, prop, message) {
  if (!obj || typeof obj[prop] === 'undefined') {
    console.error(`  ✗ FAILED: ${message}`);
    testsFailed++;
  } else {
    console.log(`  ✓ ${message}`);
    testsPassed++;
  }
}

// ============================================================================
// TESTS
// ============================================================================

console.log('\n' + '='.repeat(70));
console.log('PHASE 3 UNIT TESTS - Net Visualization Module');
console.log('='.repeat(70) + '\n');

// ============================================================================
// TEST SUITE 1: NET LAYOUT CALCULATION
// ============================================================================

console.log('TEST SUITE 1: Net Layout Calculation (getNetLayout)');
console.log('-'.repeat(70));

// Test 1.1: Get layout for standard box
const layout = netRenderer.getNetLayout(6, 4, 3, 50, 50, 30);
assert(
  typeof layout === 'object' && layout !== null,
  'getNetLayout returns object'
);

// Test 1.2: Layout has all 6 faces
assert(
  layout.front && layout.back && layout.top && layout.bottom && layout.left && layout.right,
  'Layout contains all 6 faces'
);

// Test 1.3: Front face has required properties
assert(
  layout.front.name === 'Front' && layout.front.faceWidth === 6 && layout.front.faceHeight === 3,
  'Front face has correct name, width (6 cm), height (3 cm)'
);

// Test 1.4: Top face dimensions (length × width)
assert(
  layout.top.faceWidth === 6 && layout.top.faceHeight === 4,
  'Top face dimensions are 6 × 4 (length × width)'
);

// Test 1.5: Left face dimensions (width × height)
assert(
  layout.left.faceWidth === 4 && layout.left.faceHeight === 3,
  'Left face dimensions are 4 × 3 (width × height)'
);

// Test 1.6: Back face dimensions (same as front)
assert(
  layout.back.faceWidth === 6 && layout.back.faceHeight === 3,
  'Back face dimensions are 6 × 3 (length × height)'
);

// Test 1.7: All faces have vertices array
const allHaveVertices = [
  layout.front, layout.back, layout.top, layout.bottom, layout.left, layout.right
].every(face => Array.isArray(face.vertices) && face.vertices.length === 4);
assert(allHaveVertices, 'All faces have 4 vertices');

// Test 1.8: All vertices are {x, y} objects
const allVerticesValid = [
  layout.front, layout.back, layout.top, layout.bottom, layout.left, layout.right
].every(face => face.vertices.every(v => typeof v.x === 'number' && typeof v.y === 'number'));
assert(allVerticesValid, 'All vertices have valid x, y coordinates');

// Test 1.9: Cube layout
const cubeLayout = netRenderer.getNetLayout(5, 5, 5, 50, 50, 30);
assert(
  cubeLayout.front.faceWidth === 5 && cubeLayout.front.faceHeight === 5,
  'Cube layout: all faces are 5 × 5'
);

// Test 1.10: Error handling - negative dimension
try {
  netRenderer.getNetLayout(-1, 2, 3);
  assert(false, 'Should throw error for negative dimension');
} catch (error) {
  assert(true, 'Throws error for negative dimension');
}

// Test 1.11: Error handling - zero dimension
try {
  netRenderer.getNetLayout(1, 0, 3);
  assert(false, 'Should throw error for zero dimension');
} catch (error) {
  assert(true, 'Throws error for zero dimension');
}

// Test 1.12: Error handling - invalid pixelsPerCm
try {
  netRenderer.getNetLayout(6, 4, 3, 50, 50, -5);
  assert(false, 'Should throw error for negative pixelsPerCm');
} catch (error) {
  assert(true, 'Throws error for negative pixelsPerCm');
}

console.log('');

// ============================================================================
// TEST SUITE 2: NET BOUNDING BOX
// ============================================================================

console.log('TEST SUITE 2: Net Bounding Box (getNetBoundingBox)');
console.log('-'.repeat(70));

// Test 2.1: Get bounding box
const bbox = netRenderer.getNetBoundingBox(6, 4, 3, 30);
assert(
  typeof bbox === 'object' && bbox.width > 0 && bbox.height > 0,
  'getNetBoundingBox returns valid object with width and height'
);

// Test 2.2: Bounding box has required properties
assert(
  typeof bbox.maxX === 'number' && typeof bbox.maxY === 'number',
  'Bounding box has maxX and maxY properties'
);

// Test 2.3: Bounding box calculations
// Cross pattern: width = (w + l + w) * scale, height = (w + h + w + h) * scale
const expectedWidth = (4 + 6 + 4) * 30 + 100;  // left + front + right + padding
const expectedHeight = (4 + 3 + 4 + 3) * 30 + 100;  // top + front + bottom + back + padding
assertAlmostEqual(bbox.width, expectedWidth, 1, 'Width calculation correct');
assertAlmostEqual(bbox.height, expectedHeight, 1, 'Height calculation correct');

// Test 2.4: Larger box has larger bounding box
const smallBbox = netRenderer.getNetBoundingBox(2, 2, 2, 30);
const largeBbox = netRenderer.getNetBoundingBox(10, 10, 10, 30);
assert(largeBbox.width > smallBbox.width, 'Larger box has larger bounding box width');
assert(largeBbox.height > smallBbox.height, 'Larger box has larger bounding box height');

// Test 2.5: Scale factor affects bounding box
const bbox30 = netRenderer.getNetBoundingBox(6, 4, 3, 30);
const bbox60 = netRenderer.getNetBoundingBox(6, 4, 3, 60);
assert(bbox60.width > bbox30.width, 'Doubling scale increases bounding box');

console.log('');

// ============================================================================
// TEST SUITE 3: FACE DIMENSIONS
// ============================================================================

console.log('TEST SUITE 3: Face Dimensions (getFaceDimensions)');
console.log('-'.repeat(70));

// Test 3.1: Get face dimensions
const dims = netRenderer.getFaceDimensions(6, 4, 3);
assert(
  typeof dims === 'object' && dims.front && dims.back,
  'getFaceDimensions returns object with all faces'
);

// Test 3.2: Front and back same dimensions
assert(
  dims.front.width === dims.back.width && dims.front.height === dims.back.height,
  'Front and back faces have same dimensions (6 × 3)'
);

// Test 3.3: Top and bottom same dimensions
assert(
  dims.top.width === dims.bottom.width && dims.top.height === dims.bottom.height,
  'Top and bottom faces have same dimensions (6 × 4)'
);

// Test 3.4: Left and right same dimensions
assert(
  dims.left.width === dims.right.width && dims.left.height === dims.right.height,
  'Left and right faces have same dimensions (4 × 3)'
);

// Test 3.5: All faces accounted for
assert(
  Object.keys(dims).length === 6,
  'All 6 faces present'
);

console.log('');

// ============================================================================
// TEST SUITE 4: NET SURFACE AREA VALIDATION
// ============================================================================

console.log('TEST SUITE 4: Net Surface Area (calculateNetSurfaceArea)');
console.log('-'.repeat(70));

// Test 4.1: Calculate net surface area
const netArea = netRenderer.calculateNetSurfaceArea(6, 4, 3);
// Expected: 2(6*4) + 2(6*3) + 2(4*3) = 48 + 36 + 24 = 108
assert(netArea === 108, 'Net surface area for 6×4×3 box = 108 cm²');

// Test 4.2: Cube net surface area
const cubeNetArea = netRenderer.calculateNetSurfaceArea(5, 5, 5);
// Expected: 6 * 25 = 150
assert(cubeNetArea === 150, 'Cube net surface area 5×5×5 = 150 cm²');

// Test 4.3: Unit cube
const unitArea = netRenderer.calculateNetSurfaceArea(1, 1, 1);
assert(unitArea === 6, 'Unit cube net surface area = 6 cm²');

// Test 4.4: Error handling - negative dimension
try {
  netRenderer.calculateNetSurfaceArea(-1, 2, 3);
  assert(false, 'Should throw error for negative dimension');
} catch (error) {
  assert(true, 'Throws error for negative dimension in surface area calculation');
}

console.log('');

// ============================================================================
// TEST SUITE 5: PARAMETER VALIDATION
// ============================================================================

console.log('TEST SUITE 5: Parameter Validation (validateNetParameters)');
console.log('-'.repeat(70));

// Test 5.1: Valid parameters pass
try {
  netRenderer.validateNetParameters(6, 4, 3, 0.5);
  assert(true, 'Valid parameters pass validation');
} catch (error) {
  assert(false, 'Valid parameters should pass');
}

// Test 5.2: Rejects negative dimension
try {
  netRenderer.validateNetParameters(-1, 4, 3, 0.5);
  assert(false, 'Should reject negative dimension');
} catch (error) {
  assert(true, 'Rejects negative dimension');
}

// Test 5.3: Rejects invalid animation progress (too high)
try {
  netRenderer.validateNetParameters(6, 4, 3, 1.5);
  assert(false, 'Should reject animation > 1');
} catch (error) {
  assert(true, 'Rejects animation progress > 1');
}

// Test 5.4: Rejects invalid animation progress (negative)
try {
  netRenderer.validateNetParameters(6, 4, 3, -0.1);
  assert(false, 'Should reject negative animation');
} catch (error) {
  assert(true, 'Rejects negative animation progress');
}

// Test 5.5: Accepts animation at boundary (0)
try {
  netRenderer.validateNetParameters(6, 4, 3, 0);
  assert(true, 'Accepts animation progress = 0');
} catch (error) {
  assert(false, 'Should accept 0 animation');
}

// Test 5.6: Accepts animation at boundary (1)
try {
  netRenderer.validateNetParameters(6, 4, 3, 1);
  assert(true, 'Accepts animation progress = 1');
} catch (error) {
  assert(false, 'Should accept 1 animation');
}

console.log('');

// ============================================================================
// TEST SUITE 6: NET LAYOUT POSITIONS
// ============================================================================

console.log('TEST SUITE 6: Net Face Positioning');
console.log('-'.repeat(70));

// Test 6.1: Faces are positioned correctly relative to each other
const testLayout = netRenderer.getNetLayout(6, 4, 3, 100, 100, 30);

// Top face should be above front (lower Y)
assert(
  testLayout.top.y < testLayout.front.y,
  'Top face is positioned above front face'
);

// Bottom face should be below front (higher Y)
assert(
  testLayout.bottom.y > testLayout.front.y,
  'Bottom face is positioned below front face'
);

// Left face should be to the left of front (lower X)
assert(
  testLayout.left.x < testLayout.front.x,
  'Left face is positioned left of front face'
);

// Right face should be to the right of front (higher X)
assert(
  testLayout.right.x > testLayout.front.x,
  'Right face is positioned right of front face'
);

// Test 6.2: Back face extends from bottom
assert(
  testLayout.back.y > testLayout.bottom.y,
  'Back face is positioned below bottom face'
);

// Test 6.3: Vertices form valid rectangles (4 corners each)
const frontverts = testLayout.front.vertices;
assert(frontverts.length === 4, 'Front face has 4 vertices');

// Test 6.4: Different box dimensions produce different layouts
const layout1 = netRenderer.getNetLayout(2, 2, 2, 50, 50, 30);
const layout2 = netRenderer.getNetLayout(10, 10, 10, 50, 50, 30);
assert(
  layout1.front.faceWidth !== layout2.front.faceWidth,
  'Different dimensions produce different layouts'
);

console.log('');

// ============================================================================
// TEST SUITE 7: NET RENDERING FUNCTIONS EXIST
// ============================================================================

console.log('TEST SUITE 7: Rendering Functions Availability');
console.log('-'.repeat(70));

// Test 7.1-7.5: All rendering functions exist
assert(typeof netRenderer.drawNetFace === 'function', 'drawNetFace function exists');
assert(typeof netRenderer.drawAllNetFaces === 'function', 'drawAllNetFaces function exists');
assert(typeof netRenderer.drawFoldLines === 'function', 'drawFoldLines function exists');
assert(typeof netRenderer.drawCompleteNet === 'function', 'drawCompleteNet function exists');
assert(typeof netRenderer.getNetLayout === 'function', 'getNetLayout function exists');

console.log('');

// ============================================================================
// TEST SUITE 8: CROSS-MODULE CONSISTENCY
// ============================================================================

console.log('TEST SUITE 8: Cross-Module Consistency');
console.log('-'.repeat(70));

// Test 8.1: Net surface area should equal box surface area
// Using Phase 1 geometry formula: 2(lw + lh + wh)
const length = 6, width = 4, height = 3;
const boxSurfaceArea = 2 * (length*width + length*height + width*height);
const netSurfaceArea = netRenderer.calculateNetSurfaceArea(length, width, height);
assert(
  boxSurfaceArea === netSurfaceArea,
  'Net surface area equals box surface area (both 108 cm²)'
);

// Test 8.2: Cube net equals cube surface area
const cubeBoxArea = 2 * (5*5 + 5*5 + 5*5);
const cubeNetArea2 = netRenderer.calculateNetSurfaceArea(5, 5, 5);
assert(
  cubeBoxArea === cubeNetArea2,
  'Cube net surface area equals cube surface area (both 150 cm²)'
);

// Test 8.3: Face dimensions match between layout and getFaceDimensions
const layout3 = netRenderer.getNetLayout(6, 4, 3, 0, 0, 30);
const dims3 = netRenderer.getFaceDimensions(6, 4, 3);
assert(
  layout3.front.faceWidth === dims3.front.width && layout3.front.faceHeight === dims3.front.height,
  'Layout and getFaceDimensions produce matching face dimensions'
);

console.log('');

// ============================================================================
// TEST SUITE 9: EDGE CASES AND SPECIAL VALUES
// ============================================================================

console.log('TEST SUITE 9: Edge Cases & Special Values');
console.log('-'.repeat(70));

// Test 9.1: Very small dimensions
const smallLayout = netRenderer.getNetLayout(0.1, 0.1, 0.1, 50, 50, 30);
assert(
  smallLayout.front.faceWidth === 0.1,
  'Small dimensions (0.1 cm) handled correctly'
);

// Test 9.2: Very large dimensions
const largeLayout = netRenderer.getNetLayout(1000, 1000, 1000, 50, 50, 30);
assert(
  largeLayout.front.faceWidth === 1000,
  'Large dimensions (1000 cm) handled correctly'
);

// Test 9.3: Decimal dimensions
const decimalLayout = netRenderer.getNetLayout(3.5, 2.5, 1.5, 50, 50, 30);
assert(
  decimalLayout.front.faceWidth === 3.5 && decimalLayout.front.faceHeight === 1.5,
  'Decimal dimensions (3.5, 2.5, 1.5) handled correctly'
);

// Test 9.4: Animation progress at boundaries
try {
  netRenderer.validateNetParameters(6, 4, 3, 0);
  netRenderer.validateNetParameters(6, 4, 3, 1);
  netRenderer.validateNetParameters(6, 4, 3, 0.5);
  assert(true, 'Animation progress at 0, 0.5, and 1 all valid');
} catch (error) {
  assert(false, 'Animation boundaries should be valid');
}

console.log('');

// ============================================================================
// TEST SUMMARY
// ============================================================================

console.log('='.repeat(70));
console.log('PHASE 3 TEST SUMMARY');
console.log('='.repeat(70));
console.log(`✓ Tests Passed: ${testsPassed}`);
console.log(`✗ Tests Failed: ${testsFailed}`);
console.log(`Total Tests: ${testsPassed + testsFailed}`);
console.log('='.repeat(70));

if (testsFailed === 0) {
  console.log('\n✓ ALL TESTS PASSED! Phase 3 Net Visualization Module is working correctly.\n');
  process.exit(0);
} else {
  console.log(`\n✗ ${testsFailed} test(s) failed. Please review the errors above.\n`);
  process.exit(1);
}
