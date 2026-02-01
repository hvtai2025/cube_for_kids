/**
 * GEOMETRY.TEST.JS - Unit Tests for Math Module
 * 
 * Tests for js/math/geometry.js functions
 * Run with: node js/test/geometry.test.js
 * 
 * This test suite validates that all mathematical calculations are correct
 * for rectangular prisms and cubes with known input values.
 */

// ============================================================================
// LOAD THE MODULE TO TEST
// ============================================================================

// Import geometry functions
const geometry = require('../math/geometry.js');

// ============================================================================
// TEST FRAMEWORK (Simple assertion helpers)
// ============================================================================

let testsPassed = 0;
let testsFailed = 0;
let currentTestName = '';

/**
 * Simple assert function for testing
 * @param {boolean} condition - Test condition
 * @param {string} message - Error message if condition is false
 */
function assert(condition, message) {
  if (!condition) {
    console.error(`  ✗ FAILED: ${message}`);
    testsFailed++;
  } else {
    console.log(`  ✓ ${message}`);
    testsPassed++;
  }
}

/**
 * Assert two numbers are approximately equal (within tolerance)
 * @param {number} actual - Actual value from function
 * @param {number} expected - Expected value
 * @param {number} tolerance - Allowed difference (default: 0.01)
 * @param {string} message - Test description
 */
function assertAlmostEqual(actual, expected, tolerance = 0.01, message) {
  const diff = Math.abs(actual - expected);
  if (diff > tolerance) {
    console.error(`  ✗ FAILED: ${message} (expected ${expected}, got ${actual}, diff ${diff})`);
    testsFailed++;
  } else {
    console.log(`  ✓ ${message}`);
    testsPassed++;
  }
}

// ============================================================================
// TEST SUITE
// ============================================================================

console.log('\n' + '='.repeat(70));
console.log('UNIT TEST SUITE - Phase 1: Math Module (geometry.js)');
console.log('='.repeat(70) + '\n');

// ============================================================================
// TEST 1: calculateSurfaceArea() - Total Surface Area
// ============================================================================

console.log('TEST 1: calculateSurfaceArea() - Total Surface Area Formula');
console.log('-'.repeat(70));

// Test 1.1: Standard rectangular prism (6×4×3)
// Expected: 2(6*4 + 6*3 + 4*3) = 2(24+18+12) = 2(54) = 108 cm²
assert(
  geometry.calculateSurfaceArea(6, 4, 3) === 108,
  'Standard box 6×4×3: Expected 108 cm²'
);

// Test 1.2: Cube (5×5×5)
// Expected: 2(5*5 + 5*5 + 5*5) = 2(75) = 150 cm²
assert(
  geometry.calculateSurfaceArea(5, 5, 5) === 150,
  'Cube 5×5×5: Expected 150 cm²'
);

// Test 1.3: Minimal box (1×1×1)
// Expected: 2(1+1+1) = 2(3) = 6 cm²
assert(
  geometry.calculateSurfaceArea(1, 1, 1) === 6,
  'Minimal box 1×1×1: Expected 6 cm²'
);

// Test 1.4: Large box (20×20×20)
// Expected: 2(400+400+400) = 2(1200) = 2400 cm²
assert(
  geometry.calculateSurfaceArea(20, 20, 20) === 2400,
  'Large cube 20×20×20: Expected 2400 cm²'
);

// Test 1.5: Decimal dimensions (3.5×2.5×1.5)
// Expected: 2(3.5*2.5 + 3.5*1.5 + 2.5*1.5) = 2(8.75+5.25+3.75) = 2(17.75) = 35.5 cm²
assertAlmostEqual(
  geometry.calculateSurfaceArea(3.5, 2.5, 1.5),
  35.5,
  0.01,
  'Decimal box 3.5×2.5×1.5: Expected 35.5 cm²'
);

console.log('');

// ============================================================================
// TEST 2: calculateSurfaceAreaAround() - Lateral Surface Area
// ============================================================================

console.log('TEST 2: calculateSurfaceAreaAround() - Lateral Surface Area');
console.log('-'.repeat(70));

// Test 2.1: Standard box (6×4×3)
// Expected: 2*3*(6+4) = 6*10 = 60 cm²
assert(
  geometry.calculateSurfaceAreaAround(6, 4, 3) === 60,
  'Standard box 6×4×3: Expected 60 cm²'
);

// Test 2.2: Cube (5×5×5)
// Expected: 2*5*(5+5) = 10*10 = 100 cm²
assert(
  geometry.calculateSurfaceAreaAround(5, 5, 5) === 100,
  'Cube 5×5×5: Expected 100 cm²'
);

// Test 2.3: Tall box (2×2×10)
// Expected: 2*10*(2+2) = 20*4 = 80 cm²
assert(
  geometry.calculateSurfaceAreaAround(2, 2, 10) === 80,
  'Tall box 2×2×10: Expected 80 cm²'
);

// Test 2.4: Short box (10×10×1)
// Expected: 2*1*(10+10) = 2*20 = 40 cm²
assert(
  geometry.calculateSurfaceAreaAround(10, 10, 1) === 40,
  'Short box 10×10×1: Expected 40 cm²'
);

console.log('');

// ============================================================================
// TEST 3: calculateVolume() - Volume Formula
// ============================================================================

console.log('TEST 3: calculateVolume() - Volume Formula');
console.log('-'.repeat(70));

// Test 3.1: Standard box (6×4×3)
// Expected: 6*4*3 = 72 cm³
assert(
  geometry.calculateVolume(6, 4, 3) === 72,
  'Standard box 6×4×3: Expected 72 cm³'
);

// Test 3.2: Cube (5×5×5)
// Expected: 5*5*5 = 125 cm³
assert(
  geometry.calculateVolume(5, 5, 5) === 125,
  'Cube 5×5×5: Expected 125 cm³'
);

// Test 3.3: Unit cube (1×1×1)
// Expected: 1*1*1 = 1 cm³
assert(
  geometry.calculateVolume(1, 1, 1) === 1,
  'Unit cube 1×1×1: Expected 1 cm³'
);

// Test 3.4: Large cube (10×10×10)
// Expected: 10*10*10 = 1000 cm³
assert(
  geometry.calculateVolume(10, 10, 10) === 1000,
  'Large cube 10×10×10: Expected 1000 cm³'
);

// Test 3.5: Decimal dimensions (2.5×2×1.5)
// Expected: 2.5*2*1.5 = 7.5 cm³
assertAlmostEqual(
  geometry.calculateVolume(2.5, 2, 1.5),
  7.5,
  0.01,
  'Decimal box 2.5×2×1.5: Expected 7.5 cm³'
);

console.log('');

// ============================================================================
// TEST 4: getCubeFaceAreas() - Individual Face Areas
// ============================================================================

console.log('TEST 4: getCubeFaceAreas() - Individual Face Areas');
console.log('-'.repeat(70));

// Test 4.1: Standard box (6×4×3) face areas
const faces1 = geometry.getCubeFaceAreas(6, 4, 3);
assert(faces1.top === 24, 'Box 6×4×3: Top face = 6*4 = 24 cm²');
assert(faces1.bottom === 24, 'Box 6×4×3: Bottom face = 6*4 = 24 cm²');
assert(faces1.front === 18, 'Box 6×4×3: Front face = 6*3 = 18 cm²');
assert(faces1.back === 18, 'Box 6×4×3: Back face = 6*3 = 18 cm²');
assert(faces1.left === 12, 'Box 6×4×3: Left face = 4*3 = 12 cm²');
assert(faces1.right === 12, 'Box 6×4×3: Right face = 4*3 = 12 cm²');

// Verify sum equals total surface area
const sumFaces1 = faces1.top + faces1.bottom + faces1.front + faces1.back + faces1.left + faces1.right;
assert(sumFaces1 === 108, 'Face areas sum to total surface area (108 cm²)');

// Test 4.2: Cube (5×5×5) - all faces should be equal
const faces2 = geometry.getCubeFaceAreas(5, 5, 5);
assert(faces2.top === 25, 'Cube 5×5×5: All faces = 5*5 = 25 cm²');
assert(faces2.bottom === 25, 'Cube 5×5×5: All faces equal');
assert(faces2.front === 25, 'Cube 5×5×5: All faces equal');
assert(faces2.back === 25, 'Cube 5×5×5: All faces equal');
assert(faces2.left === 25, 'Cube 5×5×5: All faces equal');
assert(faces2.right === 25, 'Cube 5×5×5: All faces equal');

console.log('');

// ============================================================================
// TEST 5: isCube() - Cube Detection
// ============================================================================

console.log('TEST 5: isCube() - Cube Detection');
console.log('-'.repeat(70));

// Test 5.1: Perfect cubes (should be true)
assert(geometry.isCube(5, 5, 5) === true, 'Perfect cube 5×5×5: TRUE');
assert(geometry.isCube(1, 1, 1) === true, 'Perfect cube 1×1×1: TRUE');
assert(geometry.isCube(10, 10, 10) === true, 'Perfect cube 10×10×10: TRUE');
assert(geometry.isCube(3.5, 3.5, 3.5) === true, 'Perfect cube 3.5×3.5×3.5: TRUE');

// Test 5.2: Non-cubes (should be false)
assert(geometry.isCube(6, 4, 3) === false, 'Box 6×4×3: FALSE (not equal)');
assert(geometry.isCube(5, 5, 4) === false, 'Box 5×5×4: FALSE (height different)');
assert(geometry.isCube(5, 4, 5) === false, 'Box 5×4×5: FALSE (width different)');
assert(geometry.isCube(4, 5, 5) === false, 'Box 4×5×5: FALSE (length different)');

console.log('');

// ============================================================================
// TEST 6: getBoxDescription() - Box Type Description
// ============================================================================

console.log('TEST 6: getBoxDescription() - Box Type Description');
console.log('-'.repeat(70));

// Test 6.1: Cube description
const cubeDesc = geometry.getBoxDescription(5, 5, 5);
assert(
  cubeDesc.includes('CUBE'),
  'Cube 5×5×5 description includes "CUBE"'
);

// Test 6.2: Non-cube description
const prismDesc = geometry.getBoxDescription(6, 4, 3);
assert(
  prismDesc.includes('RECTANGULAR PRISM'),
  'Box 6×4×3 description includes "RECTANGULAR PRISM"'
);

console.log('');

// ============================================================================
// TEST 7: Input Validation - Error Handling
// ============================================================================

console.log('TEST 7: Input Validation - Error Handling');
console.log('-'.repeat(70));

// Test 7.1: Negative dimensions should throw error
try {
  geometry.calculateSurfaceArea(-5, 4, 3);
  console.error('  ✗ FAILED: Should throw error for negative dimensions');
  testsFailed++;
} catch (error) {
  console.log('  ✓ Throws error for negative length');
  testsPassed++;
}

// Test 7.2: Zero dimensions should throw error
try {
  geometry.calculateVolume(0, 4, 3);
  console.error('  ✗ FAILED: Should throw error for zero dimension');
  testsFailed++;
} catch (error) {
  console.log('  ✓ Throws error for zero dimension');
  testsPassed++;
}

// Test 7.3: Non-numeric input should throw error
try {
  geometry.calculateSurfaceArea('abc', 4, 3);
  console.error('  ✗ FAILED: Should throw error for non-numeric input');
  testsFailed++;
} catch (error) {
  console.log('  ✓ Throws error for non-numeric input');
  testsPassed++;
}

// Test 7.4: Infinity should throw error
try {
  geometry.calculateVolume(Infinity, 4, 3);
  console.error('  ✗ FAILED: Should throw error for Infinity');
  testsFailed++;
} catch (error) {
  console.log('  ✓ Throws error for Infinity value');
  testsPassed++;
}

// Test 7.5: NaN should throw error
try {
  geometry.calculateVolume(NaN, 4, 3);
  console.error('  ✗ FAILED: Should throw error for NaN');
  testsFailed++;
} catch (error) {
  console.log('  ✓ Throws error for NaN value');
  testsPassed++;
}

console.log('');

// ============================================================================
// TEST 8: roundTo() - Decimal Rounding
// ============================================================================

console.log('TEST 8: roundTo() - Decimal Rounding Helper');
console.log('-'.repeat(70));

assert(geometry.roundTo(3.14159, 2) === 3.14, 'Round 3.14159 to 2 places: 3.14');
assert(geometry.roundTo(2.999, 1) === 3, 'Round 2.999 to 1 place: 3');
assert(geometry.roundTo(1.234567, 3) === 1.235, 'Round 1.234567 to 3 places: 1.235');
assert(geometry.roundTo(5, 2) === 5, 'Round whole number 5 to 2 places: 5');

console.log('');

// ============================================================================
// TEST 9: formatDimensionForDisplay() - Display Formatting
// ============================================================================

console.log('TEST 9: formatDimensionForDisplay() - Display Formatting');
console.log('-'.repeat(70));

assert(
  geometry.formatDimensionForDisplay(5, 'cm') === '5 cm',
  'Format 5 as cm: "5 cm"'
);

assert(
  geometry.formatDimensionForDisplay(72.5, 'cm³') === '72.5 cm³',
  'Format 72.5 as cm³: "72.5 cm³"'
);

assert(
  geometry.formatDimensionForDisplay(108.234, 'cm²', 1) === '108.2 cm²',
  'Format 108.234 as cm² with 1 decimal: "108.2 cm²"'
);

console.log('');

// ============================================================================
// TEST SUMMARY
// ============================================================================

console.log('='.repeat(70));
console.log('TEST SUMMARY');
console.log('='.repeat(70));
console.log(`✓ Tests Passed: ${testsPassed}`);
console.log(`✗ Tests Failed: ${testsFailed}`);
console.log(`Total Tests: ${testsPassed + testsFailed}`);
console.log('='.repeat(70));

if (testsFailed === 0) {
  console.log('\n✓ ALL TESTS PASSED! Phase 1 Math Module is working correctly.\n');
  process.exit(0);
} else {
  console.log(`\n✗ ${testsFailed} test(s) failed. Please review the errors above.\n`);
  process.exit(1);
}
