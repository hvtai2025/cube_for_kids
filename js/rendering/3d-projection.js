/**
 * 3D-PROJECTION.JS - 3D to 2D Coordinate Transformation Module
 * 
 * This module handles the mathematical conversion of 3D coordinates to 2D
 * canvas coordinates using ISOMETRIC PROJECTION.
 * 
 * Isometric projection is perfect for educational purposes because:
 * - Simple math (no complex perspective calculations)
 * - Objects maintain parallel lines (easy to understand)
 * - Measurements are consistent (good for learning geometry)
 * - Looks clean and clear (suitable for grade 5)
 * 
 * How it works:
 * - All 3D points {x, y, z} are converted to 2D {screenX, screenY}
 * - X-axis goes right
 * - Y-axis goes up
 * - Z-axis goes into the page (depth)
 * 
 * Education note: This demonstrates how 3D graphics work at a fundamental level!
 */

/**
 * PROJECT 3D POINT TO 2D CANVAS COORDINATES
 * 
 * Converts a 3D point in space to 2D coordinates for drawing on canvas.
 * Uses isometric projection for clarity and simplicity.
 * 
 * Mathematical formula (isometric projection):
 *   screenX = x - z
 *   screenY = y + z/2
 * 
 * This makes the Z-axis appear to go diagonally down-right at 45 degrees.
 * 
 * @param {object} point3D - 3D point: {x, y, z}
 * @param {number} scaleX - Scale factor for X dimension (pixels per cm)
 * @param {number} scaleY - Scale factor for Y dimension (pixels per cm)
 * @param {number} offsetX - Center X position on canvas (pixels)
 * @param {number} offsetY - Center Y position on canvas (pixels)
 * @returns {object} - 2D point: {x, y} in screen coordinates
 * 
 * @example
 *   const point3D = {x: 3, y: 2, z: 1};
 *   const point2D = project3DTo2D(point3D, 50, 50, 400, 300);
 *   // Returns: {x: 350, y: 325} (approximately)
 */
function project3DTo2D(point3D, scaleX = 50, scaleY = 50, offsetX = 400, offsetY = 300) {
  // Validate input
  if (!point3D || typeof point3D.x !== 'number' || typeof point3D.y !== 'number' || typeof point3D.z !== 'number') {
    throw new Error('point3D must be an object with numeric x, y, z properties');
  }
  
  // Apply isometric projection formula
  // Note: We scale each dimension and apply offset for canvas positioning
  const screenX = offsetX + (point3D.x * scaleX) - (point3D.z * scaleX * 0.5);
  const screenY = offsetY - (point3D.y * scaleY) - (point3D.z * scaleY * 0.5);
  
  return {
    x: screenX,
    y: screenY
  };
}

/**
 * PROJECT MULTIPLE 3D POINTS AT ONCE
 * 
 * Converts an array of 3D points to 2D coordinates.
 * Useful for projecting all vertices of a box at the same time.
 * 
 * @param {array} points3D - Array of 3D points: [{x, y, z}, ...]
 * @param {number} scaleX - Scale factor for X (pixels per cm)
 * @param {number} scaleY - Scale factor for Y (pixels per cm)
 * @param {number} offsetX - Center X position on canvas
 * @param {number} offsetY - Center Y position on canvas
 * @returns {array} - Array of 2D projected points: [{x, y}, ...]
 */
function projectPoints(points3D, scaleX = 50, scaleY = 50, offsetX = 400, offsetY = 300) {
  if (!Array.isArray(points3D)) {
    throw new Error('points3D must be an array');
  }
  
  return points3D.map(point => project3DTo2D(point, scaleX, scaleY, offsetX, offsetY));
}

/**
 * GET THE 8 VERTICES (CORNERS) OF A RECTANGULAR BOX
 * 
 * A rectangular prism has 8 corners. This function calculates their 3D
 * coordinates assuming the box is centered at the origin.
 * 
 * Think of it like marking the 8 corners of a real box:
 *   TOP FACE (y = h/2):
 *     - Front-left-top
 *     - Front-right-top
 *     - Back-right-top
 *     - Back-left-top
 *   BOTTOM FACE (y = -h/2):
 *     - Front-left-bottom
 *     - Front-right-bottom
 *     - Back-right-bottom
 *     - Back-left-bottom
 * 
 * @param {number} length - Length of box (X-axis, cm)
 * @param {number} width - Width of box (Z-axis, cm)
 * @param {number} height - Height of box (Y-axis, cm)
 * @returns {array} - Array of 8 vertices: [{x, y, z}, ...]
 * 
 * Vertices order:
 * [0] = front-bottom-left
 * [1] = front-bottom-right
 * [2] = front-top-right
 * [3] = front-top-left
 * [4] = back-bottom-left
 * [5] = back-bottom-right
 * [6] = back-top-right
 * [7] = back-top-left
 */
function getBoxVertices(length, width, height) {
  // Validate dimensions
  if (length <= 0 || width <= 0 || height <= 0) {
    throw new Error('All dimensions must be positive numbers');
  }
  
  // Calculate half-dimensions for centering
  const hx = length / 2;   // Half length (X)
  const hz = width / 2;    // Half width (Z)
  const hy = height / 2;   // Half height (Y)
  
  // Define the 8 vertices of the box
  // Format: [x, y, z] where:
  //   x = left(-) to right(+) along length
  //   y = bottom(-) to top(+) along height
  //   z = near(-) to far(+) along width (depth)
  
  return [
    // FRONT FACE (z = -hz)
    { x: -hx, y: -hy, z: -hz },  // [0] front-bottom-left
    { x:  hx, y: -hy, z: -hz },  // [1] front-bottom-right
    { x:  hx, y:  hy, z: -hz },  // [2] front-top-right
    { x: -hx, y:  hy, z: -hz },  // [3] front-top-left
    
    // BACK FACE (z = +hz)
    { x: -hx, y: -hy, z:  hz },  // [4] back-bottom-left
    { x:  hx, y: -hy, z:  hz },  // [5] back-bottom-right
    { x:  hx, y:  hy, z:  hz },  // [6] back-top-right
    { x: -hx, y:  hy, z:  hz }   // [7] back-top-left
  ];
}

/**
 * GET THE 12 EDGES (LINES) OF A RECTANGULAR BOX
 * 
 * A rectangular prism has 12 edges connecting its 8 vertices.
 * This function returns pairs of vertex indices that define each edge.
 * 
 * The 12 edges are:
 * - 4 edges on the front face
 * - 4 edges on the back face
 * - 4 vertical edges connecting front and back
 * 
 * @returns {array} - Array of edge pairs: [[startVertexIdx, endVertexIdx], ...]
 * 
 * Each edge is defined as an array of 2 vertex indices.
 * Use getBoxVertices() to get the actual 3D coordinates.
 */
function getBoxEdges() {
  return [
    // FRONT FACE edges (connecting vertices on front)
    [0, 1],  // bottom edge
    [1, 2],  // right edge
    [2, 3],  // top edge
    [3, 0],  // left edge
    
    // BACK FACE edges (connecting vertices on back)
    [4, 5],  // bottom edge
    [5, 6],  // right edge
    [6, 7],  // top edge
    [7, 4],  // left edge
    
    // CONNECTING EDGES (connecting front to back)
    [0, 4],  // bottom-left edge
    [1, 5],  // bottom-right edge
    [2, 6],  // top-right edge
    [3, 7]   // top-left edge
  ];
}

/**
 * GET THE 6 FACES (RECTANGLES) OF A RECTANGULAR BOX
 * 
 * Each face is defined by 4 vertices that form a rectangle.
 * Used for drawing filled faces with different colors.
 * 
 * @returns {array} - Array of face definitions, each with 4 vertex indices:
 *                    [{vertices: [idx0, idx1, idx2, idx3], name: "Top"}, ...]
 * 
 * Faces are ordered so that vertices go counter-clockwise when viewed from outside.
 * This is important for correctly determining which side is "front" for shading.
 */
function getBoxFaces() {
  return [
    // FRONT FACE (z = -hz, facing negative Z direction)
    {
      vertices: [0, 1, 2, 3],
      name: "Front",
      color: '#95E1D3'  // Mint green
    },
    
    // BACK FACE (z = +hz, facing positive Z direction)
    {
      vertices: [5, 4, 7, 6],
      name: "Back",
      color: '#FFE66D'  // Warm yellow
    },
    
    // TOP FACE (y = +hy, facing positive Y direction)
    {
      vertices: [3, 2, 6, 7],
      name: "Top",
      color: '#FF6B6B'  // Red
    },
    
    // BOTTOM FACE (y = -hy, facing negative Y direction)
    {
      vertices: [0, 4, 5, 1],
      name: "Bottom",
      color: '#4ECDC4'  // Teal
    },
    
    // LEFT FACE (x = -hx, facing negative X direction)
    {
      vertices: [4, 0, 3, 7],
      name: "Left",
      color: '#95A5FF'  // Soft purple
    },
    
    // RIGHT FACE (x = +hx, facing positive X direction)
    {
      vertices: [1, 5, 6, 2],
      name: "Right",
      color: '#FF9FF3'  // Pink
    }
  ];
}

/**
 * ROTATE A 3D POINT AROUND THE Y-AXIS (VERTICAL)
 * 
 * Rotates a point around the vertical (Y) axis by an angle.
 * Useful for animated rotation of the box.
 * 
 * Formula for Y-axis rotation:
 *   x' = x*cos(angle) - z*sin(angle)
 *   y' = y (unchanged)
 *   z' = x*sin(angle) + z*cos(angle)
 * 
 * @param {object} point - 3D point: {x, y, z}
 * @param {number} angleRadians - Rotation angle in radians
 * @returns {object} - Rotated point: {x, y, z}
 * 
 * @example
 *   // Rotate 45 degrees (Math.PI/4 radians) around Y axis
 *   const point = {x: 3, y: 0, z: 0};
 *   const rotated = rotatePointY(point, Math.PI / 4);
 */
function rotatePointY(point, angleRadians) {
  if (!point || typeof point.x !== 'number' || typeof point.y !== 'number' || typeof point.z !== 'number') {
    throw new Error('point must be an object with numeric x, y, z properties');
  }
  
  const cos = Math.cos(angleRadians);
  const sin = Math.sin(angleRadians);
  
  return {
    x: point.x * cos - point.z * sin,
    y: point.y,  // Y doesn't change when rotating around Y axis
    z: point.x * sin + point.z * cos
  };
}

/**
 * ROTATE ALL VERTICES AROUND THE Y-AXIS
 * 
 * Applies Y-axis rotation to all vertices of the box.
 * 
 * @param {array} vertices - Array of 3D vertices
 * @param {number} angleRadians - Rotation angle in radians
 * @returns {array} - Array of rotated vertices
 */
function rotateVertices(vertices, angleRadians) {
  if (!Array.isArray(vertices)) {
    throw new Error('vertices must be an array');
  }
  
  return vertices.map(vertex => rotatePointY(vertex, angleRadians));
}

/**
 * CALCULATE DEPTH ORDER FOR DRAWING (Z-SORTING)
 * 
 * For proper drawing of overlapping faces, we need to draw them
 * from back to front (painters algorithm). This calculates the
 * average Z-depth of each face.
 * 
 * @param {array} vertices - Array of 3D vertices
 * @param {array} faces - Array of face definitions (with vertex indices)
 * @returns {array} - Faces sorted by depth (back-to-front)
 */
function getSortedFacesByDepth(vertices, faces) {
  // Calculate average Z for each face
  const facesWithDepth = faces.map(face => ({
    ...face,
    depth: face.vertices.reduce((sum, idx) => sum + vertices[idx].z, 0) / 4
  }));
  
  // Sort by depth (ascending = back to front)
  return facesWithDepth.sort((a, b) => a.depth - b.depth);
}

/**
 * GET DISTANCE FROM CAMERA TO A POINT
 * 
 * Used to determine which faces are closer/farther for proper rendering order.
 * Simulates a camera at a fixed distance from the center.
 * 
 * @param {object} point - 3D point {x, y, z}
 * @param {number} cameraDistance - Distance of camera from origin
 * @returns {number} - Distance from camera to point
 */
function getDistanceFromCamera(point, cameraDistance = 25) {
  // Simple distance calculation (could be enhanced for perspective)
  return Math.sqrt(
    point.x * point.x +
    point.y * point.y +
    (point.z + cameraDistance) * (point.z + cameraDistance)
  );
}

/**
 * VALIDATE 3D POINT
 * 
 * Helper function to ensure a point has valid x, y, z coordinates.
 * 
 * @param {object} point - Point to validate
 * @returns {boolean} - True if valid
 * @throws {Error} - If invalid
 */
function validatePoint3D(point) {
  if (!point || typeof point.x !== 'number' || typeof point.y !== 'number' || typeof point.z !== 'number') {
    throw new Error('Invalid 3D point: must have numeric x, y, z properties');
  }
  return true;
}

// ============================================================================
// EXPORT FOR USE IN OTHER MODULES
// ============================================================================

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    project3DTo2D,
    projectPoints,
    getBoxVertices,
    getBoxEdges,
    getBoxFaces,
    rotatePointY,
    rotateVertices,
    getSortedFacesByDepth,
    getDistanceFromCamera,
    validatePoint3D
  };
}
