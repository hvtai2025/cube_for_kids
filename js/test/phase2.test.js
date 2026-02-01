/**
 * PHASE2.TEST.JS - Unit Tests for Rendering Modules
 * 
 * Tests for:
 * - js/rendering/3d-projection.js (3D to 2D coordinate transformation)
 * - js/rendering/canvas-renderer.js (Canvas drawing operations)
 * 
 * Run with: node js/test/phase2.test.js
 */

// ============================================================================
// LOAD MODULES TO TEST
// ============================================================================

const projection = require('../rendering/3d-projection.js');
const renderer = require('../rendering/canvas-renderer.js');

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

function assertObjectEqual(actual, expected, message) {
  const match = actual && expected &&
    typeof actual.x === 'number' && typeof actual.y === 'number' &&
    Math.abs(actual.x - expected.x) < 0.1 && Math.abs(actual.y - expected.y) < 0.1;
  
  if (!match) {
    console.error(`  ✗ FAILED: ${message} (expected {x:${expected.x}, y:${expected.y}}, got {x:${actual.x}, y:${actual.y}})`);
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
console.log('PHASE 2 UNIT TESTS - Rendering Modules');
console.log('='.repeat(70) + '\n');

// ============================================================================
// TEST SUITE 1: 3D PROJECTION
// ============================================================================

console.log('TEST SUITE 1: 3D Projection Module (3d-projection.js)');
console.log('-'.repeat(70));

// Test 1.1: Project single point
const point3D = { x: 3, y: 2, z: 1 };
const projected = projection.project3DTo2D(point3D, 50, 50, 400, 300);
assert(
  typeof projected.x === 'number' && typeof projected.y === 'number',
  'project3DTo2D returns {x, y} object'
);

// Test 1.2: Origin projection (should be at offset)
const origin = { x: 0, y: 0, z: 0 };
const projectedOrigin = projection.project3DTo2D(origin, 50, 50, 400, 300);
assertObjectEqual(
  projectedOrigin,
  { x: 400, y: 300 },
  'Origin (0,0,0) projects to canvas center'
);

// Test 1.3: X-axis movement
const xPoint = { x: 2, y: 0, z: 0 };
const projectedX = projection.project3DTo2D(xPoint, 50, 50, 400, 300);
assert(
  projectedX.x > 400,
  'Moving +X increases screen X coordinate'
);

// Test 1.4: Y-axis movement
const yPoint = { x: 0, y: 2, z: 0 };
const projectedY = projection.project3DTo2D(yPoint, 50, 50, 400, 300);
assert(
  projectedY.y < 300,
  'Moving +Y decreases screen Y (up on canvas)'
);

// Test 1.5: Z-axis movement (depth)
const zPoint = { x: 0, y: 0, z: 2 };
const projectedZ = projection.project3DTo2D(zPoint, 50, 50, 400, 300);
assert(
  projectedZ.x < 400 && projectedZ.y < 300,
  'Moving +Z moves point left and up (depth effect)'
);

// Test 1.6: Project multiple points
const points = [
  { x: 0, y: 0, z: 0 },
  { x: 1, y: 1, z: 1 },
  { x: 2, y: 2, z: 2 }
];
const projectedPoints = projection.projectPoints(points, 50, 50, 400, 300);
assert(
  Array.isArray(projectedPoints) && projectedPoints.length === 3,
  'projectPoints returns array of 3 projected points'
);

// Test 1.7: All projected points are valid
const allValid = projectedPoints.every(p => typeof p.x === 'number' && typeof p.y === 'number');
assert(allValid, 'All projected points have valid x, y coordinates');

console.log('');

// ============================================================================
// TEST SUITE 2: BOX VERTICES
// ============================================================================

console.log('TEST SUITE 2: Box Vertices (getBoxVertices)');
console.log('-'.repeat(70));

// Test 2.1: Get vertices for 6×4×3 box
const vertices = projection.getBoxVertices(6, 4, 3);
assert(
  Array.isArray(vertices) && vertices.length === 8,
  'getBoxVertices returns array of 8 vertices'
);

// Test 2.2: All vertices have x, y, z coordinates
const verticesValid = vertices.every(v => 
  typeof v.x === 'number' && typeof v.y === 'number' && typeof v.z === 'number'
);
assert(verticesValid, 'All vertices have valid x, y, z coordinates');

// Test 2.3: Cube (equal dimensions)
const cubeVertices = projection.getBoxVertices(5, 5, 5);
assert(cubeVertices.length === 8, 'Cube also has 8 vertices');

// Test 2.4: Verify vertex bounds for 6×4×3
const hx = 3, hz = 2, hy = 1.5;
const boundsValid = vertices.every(v => 
  Math.abs(v.x) <= hx && Math.abs(v.y) <= hy && Math.abs(v.z) <= hz
);
assert(boundsValid, 'All vertices within expected bounds');

// Test 2.5: Error handling - negative dimension
try {
  projection.getBoxVertices(-1, 2, 3);
  assert(false, 'Should throw error for negative dimension');
} catch (error) {
  assert(true, 'Throws error for negative dimension');
}

// Test 2.6: Error handling - zero dimension
try {
  projection.getBoxVertices(0, 2, 3);
  assert(false, 'Should throw error for zero dimension');
} catch (error) {
  assert(true, 'Throws error for zero dimension');
}

console.log('');

// ============================================================================
// TEST SUITE 3: BOX EDGES
// ============================================================================

console.log('TEST SUITE 3: Box Edges (getBoxEdges)');
console.log('-'.repeat(70));

// Test 3.1: Get edges
const edges = projection.getBoxEdges();
assert(
  Array.isArray(edges) && edges.length === 12,
  'getBoxEdges returns array of 12 edges'
);

// Test 3.2: Each edge is a pair of vertex indices
const edgesValid = edges.every(e => 
  Array.isArray(e) && e.length === 2 && 
  typeof e[0] === 'number' && typeof e[1] === 'number'
);
assert(edgesValid, 'All edges are valid [startIdx, endIdx] pairs');

// Test 3.3: Edge indices are in valid range
const edgeIndicesValid = edges.every(e => 
  e[0] >= 0 && e[0] < 8 && e[1] >= 0 && e[1] < 8
);
assert(edgeIndicesValid, 'All edge indices are in range 0-7');

// Test 3.4: No duplicate edges
const edgeStrings = edges.map(e => [Math.min(e[0], e[1]), Math.max(e[0], e[1])].join(','));
const uniqueEdges = new Set(edgeStrings);
assert(uniqueEdges.size === 12, 'All 12 edges are unique');

console.log('');

// ============================================================================
// TEST SUITE 4: BOX FACES
// ============================================================================

console.log('TEST SUITE 4: Box Faces (getBoxFaces)');
console.log('-'.repeat(70));

// Test 4.1: Get faces
const faces = projection.getBoxFaces();
assert(
  Array.isArray(faces) && faces.length === 6,
  'getBoxFaces returns array of 6 faces'
);

// Test 4.2: Each face has vertices array and name
const facesValid = faces.every(f => 
  Array.isArray(f.vertices) && f.vertices.length === 4 && typeof f.name === 'string'
);
assert(facesValid, 'All faces have vertices array and name');

// Test 4.3: Verify face names
const faceNames = faces.map(f => f.name);
const expectedNames = ['Front', 'Back', 'Top', 'Bottom', 'Left', 'Right'];
const namesValid = expectedNames.every(name => faceNames.includes(name));
assert(namesValid, 'All 6 expected face names present');

// Test 4.4: Each face has a color
const facesHaveColors = faces.every(f => typeof f.color === 'string');
assert(facesHaveColors, 'All faces have color property');

// Test 4.5: Face vertex indices are valid
const faceVerticesValid = faces.every(f => 
  f.vertices.every(idx => idx >= 0 && idx < 8)
);
assert(faceVerticesValid, 'All face vertex indices are in range 0-7');

console.log('');

// ============================================================================
// TEST SUITE 5: POINT ROTATION
// ============================================================================

console.log('TEST SUITE 5: Point Rotation (rotatePointY)');
console.log('-'.repeat(70));

// Test 5.1: Rotate point 90 degrees
const point = { x: 1, y: 0, z: 0 };
const rotated90 = projection.rotatePointY(point, Math.PI / 2);
assertAlmostEqual(rotated90.x, 0, 0.01, 'Rotating (1,0,0) by 90° gives x ≈ 0');
assertAlmostEqual(rotated90.z, 1, 0.01, 'Rotating (1,0,0) by 90° gives z ≈ 1');

// Test 5.2: Y coordinate unchanged by Y-axis rotation
const rotatedPoint = projection.rotatePointY({ x: 1, y: 5, z: 1 }, Math.PI / 4);
assertAlmostEqual(rotatedPoint.y, 5, 0.01, 'Y coordinate unchanged by Y-axis rotation');

// Test 5.3: Rotate 360 degrees (full circle)
const point360 = projection.rotatePointY({ x: 2, y: 3, z: 4 }, Math.PI * 2);
assertAlmostEqual(point360.x, 2, 0.01, '360° rotation returns to original x');
assertAlmostEqual(point360.y, 3, 0.01, '360° rotation returns to original y');
assertAlmostEqual(point360.z, 4, 0.01, '360° rotation returns to original z');

// Test 5.4: Error handling - invalid point
try {
  projection.rotatePointY({ x: 1, y: 2 }, 0);
  assert(false, 'Should throw error for invalid point (missing z)');
} catch (error) {
  assert(true, 'Throws error for invalid point');
}

console.log('');

// ============================================================================
// TEST SUITE 6: ROTATE VERTICES
// ============================================================================

console.log('TEST SUITE 6: Rotate All Vertices (rotateVertices)');
console.log('-'.repeat(70));

// Test 6.1: Rotate all vertices
const originalVertices = projection.getBoxVertices(4, 3, 2);
const rotatedVertices = projection.rotateVertices(originalVertices, Math.PI / 4);
assert(
  Array.isArray(rotatedVertices) && rotatedVertices.length === 8,
  'rotateVertices returns array of 8 vertices'
);

// Test 6.2: Each rotated vertex is valid
const rotatedValid = rotatedVertices.every(v => 
  typeof v.x === 'number' && typeof v.y === 'number' && typeof v.z === 'number'
);
assert(rotatedValid, 'All rotated vertices have valid coordinates');

// Test 6.3: Y coordinates unchanged
const yCoordinatesMatch = rotatedVertices.every((v, i) => 
  Math.abs(v.y - originalVertices[i].y) < 0.01
);
assert(yCoordinatesMatch, 'Y coordinates unchanged after Y-axis rotation');

console.log('');

// ============================================================================
// TEST SUITE 7: SORT FACES BY DEPTH
// ============================================================================

console.log('TEST SUITE 7: Sort Faces by Depth (getSortedFacesByDepth)');
console.log('-'.repeat(70));

// Test 7.1: Sort faces
const testVertices = projection.getBoxVertices(6, 4, 3);
const testFaces = projection.getBoxFaces();
const sortedFaces = projection.getSortedFacesByDepth(testVertices, testFaces);
assert(
  Array.isArray(sortedFaces) && sortedFaces.length === 6,
  'getSortedFacesByDepth returns array of 6 faces'
);

// Test 7.2: Each sorted face still has vertices and name
const sortedValid = sortedFaces.every(f => 
  Array.isArray(f.vertices) && typeof f.name === 'string' && typeof f.depth === 'number'
);
assert(sortedValid, 'All sorted faces have vertices, name, and depth');

// Test 7.3: Faces are sorted by depth (ascending)
let isSorted = true;
for (let i = 1; i < sortedFaces.length; i++) {
  if (sortedFaces[i].depth < sortedFaces[i-1].depth) {
    isSorted = false;
    break;
  }
}
assert(isSorted, 'Faces are sorted by depth (back to front)');

console.log('');

// ============================================================================
// TEST SUITE 8: DISTANCE FROM CAMERA
// ============================================================================

console.log('TEST SUITE 8: Distance from Camera (getDistanceFromCamera)');
console.log('-'.repeat(70));

// Test 8.1: Distance calculation
const testPoint = { x: 0, y: 0, z: 0 };
const distance = projection.getDistanceFromCamera(testPoint, 25);
assert(typeof distance === 'number' && distance > 0, 'getDistanceFromCamera returns positive number');

// Test 8.2: Point at camera distance
const distance2 = projection.getDistanceFromCamera({ x: 0, y: 0, z: -25 }, 25);
assertAlmostEqual(distance2, 0, 0.1, 'Distance is ~0 when point is at camera');

// Test 8.3: Different points have different distances
const dist1 = projection.getDistanceFromCamera({ x: 1, y: 0, z: 0 }, 20);
const dist2 = projection.getDistanceFromCamera({ x: 5, y: 0, z: 0 }, 20);
assert(dist2 > dist1, 'Farther point has greater distance');

console.log('');

// ============================================================================
// TEST SUITE 9: CANVAS RENDERER HELPERS
// ============================================================================

console.log('TEST SUITE 9: Canvas Renderer Helpers');
console.log('-'.repeat(70));

// Test 9.1: Validate point 3D
try {
  projection.validatePoint3D({ x: 1, y: 2, z: 3 });
  assert(true, 'Valid 3D point passes validation');
} catch (error) {
  assert(false, 'Valid 3D point should pass validation');
}

// Test 9.2: Validate rejects invalid point
try {
  projection.validatePoint3D({ x: 1, y: 2 });
  assert(false, 'Invalid 3D point should throw error');
} catch (error) {
  assert(true, 'Invalid 3D point throws error');
}

// Test 9.3: Validate renderer functions exist
assert(typeof renderer.clearCanvas === 'function', 'clearCanvas function exists');
assert(typeof renderer.drawLine === 'function', 'drawLine function exists');
assert(typeof renderer.drawPolygon === 'function', 'drawPolygon function exists');
assert(typeof renderer.drawText === 'function', 'drawText function exists');

// Test 9.4: Validate canvas context
try {
  renderer.validateCanvasContext({ fillRect: function() {} });
  assert(true, 'Valid canvas context passes validation');
} catch (error) {
  assert(false, 'Valid canvas context should pass');
}

// Test 9.5: Validate rejects invalid canvas context
try {
  renderer.validateCanvasContext(null);
  assert(false, 'Invalid context should throw error');
} catch (error) {
  assert(true, 'Invalid context throws error');
}

// Test 9.6: Validate vertices array
try {
  renderer.validateVerticesArray([{x: 0, y: 0}]);
  assert(true, 'Valid vertices array passes validation');
} catch (error) {
  assert(false, 'Valid vertices array should pass');
}

// Test 9.7: Validate rejects empty array
try {
  renderer.validateVerticesArray([]);
  assert(false, 'Empty vertices array should throw error');
} catch (error) {
  assert(true, 'Empty vertices array throws error');
}

console.log('');

// ============================================================================
// TEST SUMMARY
// ============================================================================

console.log('='.repeat(70));
console.log('PHASE 2 TEST SUMMARY');
console.log('='.repeat(70));
console.log(`✓ Tests Passed: ${testsPassed}`);
console.log(`✗ Tests Failed: ${testsFailed}`);
console.log(`Total Tests: ${testsPassed + testsFailed}`);
console.log('='.repeat(70));

if (testsFailed === 0) {
  console.log('\n✓ ALL TESTS PASSED! Phase 2 Rendering Modules are working correctly.\n');
  process.exit(0);
} else {
  console.log(`\n✗ ${testsFailed} test(s) failed. Please review the errors above.\n`);
  process.exit(1);
}
