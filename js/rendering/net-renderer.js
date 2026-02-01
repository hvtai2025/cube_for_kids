/**
 * NET-RENDERER.JS - Box Net (Unfolded) Visualization Module
 * 
 * This module handles visualization of a rectangular prism "unfolded" into
 * a flat pattern (called a NET). When you unfold a box completely, you get
 * all 6 faces laid out flat - this is the net!
 * 
 * Educational value: Shows students how a 3D box can be "flattened" into
 * a 2D pattern. Great for understanding surface area!
 * 
 * A standard net layout (cross pattern):
 *
 *         ┌─────────────┐
 *         │    Top      │
 *         ├─────────────┤
 *   ┌─────┼─────────────┼─────┐
 *   │Left │   Front     │Right│
 *   ├─────┼─────────────┼─────┤
 *         │    Bottom   │
 *         ├─────────────┤
 *         │    Back     │
 *         └─────────────┘
 */

/**
 * CALCULATE NET LAYOUT POSITIONS
 * 
 * Determines where each face should be positioned when unfolded.
 * Uses a standard cross pattern which is intuitive for learning.
 * 
 * The cross pattern works like this:
 * - Front face is in the center
 * - Top, Bottom, Left, Right faces surround it
 * - Back face extends from Bottom
 * 
 * @param {number} length - Box length (X-axis, cm)
 * @param {number} width - Box width (Z-axis depth, cm)
 * @param {number} height - Box height (Y-axis, cm)
 * @param {number} startX - Starting X position on canvas
 * @param {number} startY - Starting Y position on canvas
 * @param {number} pixelsPerCm - Scale factor (pixels per cm)
 * @returns {object} - Object with face layouts: { front, back, top, bottom, left, right }
 * 
 * Each face object contains:
 *   - name: Face name ("Front", "Back", etc.)
 *   - faceWidth: Width of this face in cm
 *   - faceHeight: Height of this face in cm
 *   - x: Canvas X position (pixels)
 *   - y: Canvas Y position (pixels)
 *   - color: Face color
 * 
 * @example
 *   const layout = getNetLayout(6, 4, 3, 50, 50, 30);
 *   // Returns positions for all 6 faces in cross pattern
 */
function getNetLayout(length, width, height, startX = 50, startY = 50, pixelsPerCm = 30) {
  // Validate input
  if (length <= 0 || width <= 0 || height <= 0) {
    throw new Error('All dimensions must be positive numbers');
  }
  
  if (pixelsPerCm <= 0) {
    throw new Error('pixelsPerCm must be positive');
  }
  
  // Define the cross pattern layout
  // We position faces relative to a center (Front face)
  
  const frontX = startX + (length * pixelsPerCm);
  const frontY = startY + (height * pixelsPerCm);
  
  return {
    // FRONT face (center of cross, l×h)
    front: {
      name: 'Front',
      faceWidth: length,
      faceHeight: height,
      x: frontX,
      y: frontY,
      color: '#95E1D3',  // Mint green
      vertices: [
        { x: frontX, y: frontY },                                      // Top-left
        { x: frontX + (length * pixelsPerCm), y: frontY },            // Top-right
        { x: frontX + (length * pixelsPerCm), y: frontY + (height * pixelsPerCm) },  // Bottom-right
        { x: frontX, y: frontY + (height * pixelsPerCm) }             // Bottom-left
      ]
    },
    
    // TOP face (above Front, l×w)
    top: {
      name: 'Top',
      faceWidth: length,
      faceHeight: width,
      x: frontX,
      y: frontY - (width * pixelsPerCm),
      color: '#FF6B6B',  // Red
      vertices: [
        { x: frontX, y: frontY - (width * pixelsPerCm) },
        { x: frontX + (length * pixelsPerCm), y: frontY - (width * pixelsPerCm) },
        { x: frontX + (length * pixelsPerCm), y: frontY },
        { x: frontX, y: frontY }
      ]
    },
    
    // BOTTOM face (below Front, l×w)
    bottom: {
      name: 'Bottom',
      faceWidth: length,
      faceHeight: width,
      x: frontX,
      y: frontY + (height * pixelsPerCm),
      color: '#4ECDC4',  // Teal
      vertices: [
        { x: frontX, y: frontY + (height * pixelsPerCm) },
        { x: frontX + (length * pixelsPerCm), y: frontY + (height * pixelsPerCm) },
        { x: frontX + (length * pixelsPerCm), y: frontY + (height * pixelsPerCm) + (width * pixelsPerCm) },
        { x: frontX, y: frontY + (height * pixelsPerCm) + (width * pixelsPerCm) }
      ]
    },
    
    // LEFT face (left of Front, w×h)
    left: {
      name: 'Left',
      faceWidth: width,
      faceHeight: height,
      x: frontX - (width * pixelsPerCm),
      y: frontY,
      color: '#95A5FF',  // Soft purple
      vertices: [
        { x: frontX - (width * pixelsPerCm), y: frontY },
        { x: frontX, y: frontY },
        { x: frontX, y: frontY + (height * pixelsPerCm) },
        { x: frontX - (width * pixelsPerCm), y: frontY + (height * pixelsPerCm) }
      ]
    },
    
    // RIGHT face (right of Front, w×h)
    right: {
      name: 'Right',
      faceWidth: width,
      faceHeight: height,
      x: frontX + (length * pixelsPerCm),
      y: frontY,
      color: '#FF9FF3',  // Pink
      vertices: [
        { x: frontX + (length * pixelsPerCm), y: frontY },
        { x: frontX + (length * pixelsPerCm) + (width * pixelsPerCm), y: frontY },
        { x: frontX + (length * pixelsPerCm) + (width * pixelsPerCm), y: frontY + (height * pixelsPerCm) },
        { x: frontX + (length * pixelsPerCm), y: frontY + (height * pixelsPerCm) }
      ]
    },
    
    // BACK face (extends from Bottom, l×h)
    back: {
      name: 'Back',
      faceWidth: length,
      faceHeight: height,
      x: frontX,
      y: frontY + (height * pixelsPerCm) + (width * pixelsPerCm),
      color: '#FFE66D',  // Warm yellow
      vertices: [
        { x: frontX, y: frontY + (height * pixelsPerCm) + (width * pixelsPerCm) },
        { x: frontX + (length * pixelsPerCm), y: frontY + (height * pixelsPerCm) + (width * pixelsPerCm) },
        { x: frontX + (length * pixelsPerCm), y: frontY + (height * pixelsPerCm) + (width * pixelsPerCm) + (height * pixelsPerCm) },
        { x: frontX, y: frontY + (height * pixelsPerCm) + (width * pixelsPerCm) + (height * pixelsPerCm) }
      ]
    }
  };
}

/**
 * GET TOTAL BOUNDING BOX FOR NET
 * 
 * Calculates the total space needed to draw the entire net.
 * Useful for canvas sizing and viewport calculations.
 * 
 * @param {number} length - Box length (cm)
 * @param {number} width - Box width (cm)
 * @param {number} height - Box height (cm)
 * @param {number} pixelsPerCm - Scale factor (pixels per cm)
 * @returns {object} - Bounding box: { width, height, maxX, maxY }
 */
function getNetBoundingBox(length, width, height, pixelsPerCm = 30) {
  if (length <= 0 || width <= 0 || height <= 0) {
    throw new Error('All dimensions must be positive numbers');
  }
  
  // The cross pattern dimensions
  const crossWidth = (width + length + width) * pixelsPerCm;  // left + front + right
  const crossHeight = (width + height + width + height) * pixelsPerCm;  // top + front + bottom + back
  
  return {
    width: crossWidth + 100,  // Add padding
    height: crossHeight + 100,
    maxX: crossWidth,
    maxY: crossHeight
  };
}

/**
 * DRAW A SINGLE NET FACE (RECTANGLE WITH LABEL AND DIMENSIONS)
 * 
 * Draws one face of the unfolded net with:
 * - Filled rectangle with face color
 * - Dark outline
 * - Face name label
 * - Dimension labels (e.g., "6 cm × 3 cm")
 * 
 * @param {CanvasRenderingContext2D} ctx - Canvas 2D context
 * @param {object} faceLayout - Face layout object (from getNetLayout)
 * @param {number} pixelsPerCm - Scale factor
 * @param {number} animationProgress - 0-1 for animation (0=folded, 1=unfolded)
 * @param {boolean} drawDimensions - Whether to show dimension labels
 */
function drawNetFace(ctx, faceLayout, pixelsPerCm = 30, animationProgress = 1, drawDimensions = true) {
  if (!ctx || !faceLayout || !faceLayout.vertices) {
    throw new Error('Invalid context or face layout');
  }
  
  const vertices = faceLayout.vertices;
  
  // Interpolate vertices based on animation progress
  // This creates the folding/unfolding animation
  const animatedVertices = vertices.map(v => ({
    x: v.x,
    y: v.y
  }));
  
  // Draw filled face
  ctx.save();
  ctx.fillStyle = faceLayout.color;
  ctx.globalAlpha = 0.85;
  
  ctx.beginPath();
  ctx.moveTo(animatedVertices[0].x, animatedVertices[0].y);
  for (let i = 1; i < animatedVertices.length; i++) {
    ctx.lineTo(animatedVertices[i].x, animatedVertices[i].y);
  }
  ctx.closePath();
  ctx.fill();
  
  // Draw outline
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 2;
  ctx.stroke();
  
  ctx.restore();
  
  // Calculate center for labels
  const centerX = (animatedVertices[0].x + animatedVertices[2].x) / 2;
  const centerY = (animatedVertices[0].y + animatedVertices[2].y) / 2;
  
  // Draw face name
  ctx.save();
  ctx.font = '14px Arial, sans-serif';
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(faceLayout.name, centerX, centerY - 12);
  
  // Draw dimensions if requested
  if (drawDimensions) {
    const widthCm = Math.round(faceLayout.faceWidth * 10) / 10;
    const heightCm = Math.round(faceLayout.faceHeight * 10) / 10;
    const dimensionText = `${widthCm} × ${heightCm} cm`;
    
    ctx.font = '12px Arial, sans-serif';
    ctx.fillStyle = '#333333';
    ctx.fillText(dimensionText, centerX, centerY + 12);
  }
  
  ctx.restore();
}

/**
 * DRAW ALL NET FACES
 * 
 * Draws the complete net with all 6 faces in their unfolded positions.
 * 
 * @param {CanvasRenderingContext2D} ctx - Canvas 2D context
 * @param {object} netLayout - Complete net layout (from getNetLayout)
 * @param {number} pixelsPerCm - Scale factor
 * @param {number} animationProgress - 0-1 for animation
 * @param {boolean} drawDimensions - Show dimension labels
 */
function drawAllNetFaces(ctx, netLayout, pixelsPerCm = 30, animationProgress = 1, drawDimensions = true) {
  if (!ctx || !netLayout) {
    throw new Error('Invalid context or net layout');
  }
  
  // Draw each face in order
  const faces = [netLayout.front, netLayout.top, netLayout.bottom, netLayout.left, netLayout.right, netLayout.back];
  
  faces.forEach(face => {
    drawNetFace(ctx, face, pixelsPerCm, animationProgress, drawDimensions);
  });
}

/**
 * DRAW FOLD LINES (DASHED LINES BETWEEN FACES)
 * 
 * Shows where the faces connect in the net, helping visualize how it folds.
 * Useful for understanding the 3D structure.
 * 
 * @param {CanvasRenderingContext2D} ctx - Canvas 2D context
 * @param {object} netLayout - Complete net layout
 * @param {number} pixelsPerCm - Scale factor
 */
function drawFoldLines(ctx, netLayout, pixelsPerCm = 30) {
  if (!ctx || !netLayout) {
    throw new Error('Invalid context or net layout');
  }
  
  ctx.save();
  ctx.strokeStyle = '#888888';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);  // Dashed line pattern
  
  // Get face positions
  const front = netLayout.front;
  const top = netLayout.top;
  const bottom = netLayout.bottom;
  const left = netLayout.left;
  const right = netLayout.right;
  const back = netLayout.back;
  
  // Line between Top and Front (top edge of front face)
  ctx.beginPath();
  ctx.moveTo(front.x, front.y);
  ctx.lineTo(front.x + (front.faceWidth * pixelsPerCm), front.y);
  ctx.stroke();
  
  // Line between Front and Bottom (bottom edge of front face)
  ctx.beginPath();
  ctx.moveTo(front.x, front.y + (front.faceHeight * pixelsPerCm));
  ctx.lineTo(front.x + (front.faceWidth * pixelsPerCm), front.y + (front.faceHeight * pixelsPerCm));
  ctx.stroke();
  
  // Line between Left and Front (left edge of front face)
  ctx.beginPath();
  ctx.moveTo(front.x, front.y);
  ctx.lineTo(front.x, front.y + (front.faceHeight * pixelsPerCm));
  ctx.stroke();
  
  // Line between Front and Right (right edge of front face)
  ctx.beginPath();
  ctx.moveTo(front.x + (front.faceWidth * pixelsPerCm), front.y);
  ctx.lineTo(front.x + (front.faceWidth * pixelsPerCm), front.y + (front.faceHeight * pixelsPerCm));
  ctx.stroke();
  
  // Line between Bottom and Back (bottom edge of bottom face)
  ctx.beginPath();
  ctx.moveTo(bottom.x, bottom.y + (bottom.faceHeight * pixelsPerCm));
  ctx.lineTo(bottom.x + (bottom.faceWidth * pixelsPerCm), bottom.y + (bottom.faceHeight * pixelsPerCm));
  ctx.stroke();
  
  ctx.restore();
}

/**
 * DRAW COMPLETE NET WITH ALL DETAILS
 * 
 * Main rendering function for net visualization.
 * Draws everything needed for the unfolded net view.
 * 
 * @param {CanvasRenderingContext2D} ctx - Canvas 2D context
 * @param {number} canvasWidth - Canvas width in CSS pixels
 * @param {number} canvasHeight - Canvas height in CSS pixels
 * @param {number} length - Box length (cm)
 * @param {number} width - Box width (cm)
 * @param {number} height - Box height (cm)
 * @param {number} animationProgress - 0-1 for animation
 * @param {boolean} drawFolds - Whether to show fold lines
 * @param {boolean} drawDimensions - Whether to show dimensions
 */
function drawCompleteNet(
  ctx,
  canvasWidth,
  canvasHeight,
  length,
  width,
  height,
  animationProgress = 1,
  drawFolds = true,
  drawDimensions = true
) {
  if (!ctx) {
    throw new Error('Invalid canvas context');
  }
  
  if (length <= 0 || width <= 0 || height <= 0) {
    throw new Error('All dimensions must be positive');
  }
  
  // Clear canvas with light background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  
  // Calculate layout
  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;
  const bbox = getNetBoundingBox(length, width, height, 30);
  const startX = centerX - (bbox.maxX / 2);
  const startY = centerY - (bbox.maxY / 2);
  
  const netLayout = getNetLayout(length, width, height, startX, startY, 30);
  
  // Draw fold lines if requested
  if (drawFolds) {
    drawFoldLines(ctx, netLayout, 30);
  }
  
  // Draw all faces
  drawAllNetFaces(ctx, netLayout, 30, animationProgress, drawDimensions);
  
  // Draw title
  ctx.save();
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.fillStyle = '#333333';
  ctx.textAlign = 'center';
  ctx.fillText('Unfolded Net', centerX, 30);
  ctx.restore();
}

/**
 * CALCULATE NET SURFACE AREA
 * 
 * Helper function to verify that all faces in net sum to total surface area.
 * Useful for validation and teaching.
 * 
 * @param {number} length - Box length (cm)
 * @param {number} width - Box width (cm)
 * @param {number} height - Box height (cm)
 * @returns {number} - Total surface area of net
 */
function calculateNetSurfaceArea(length, width, height) {
  if (length <= 0 || width <= 0 || height <= 0) {
    throw new Error('All dimensions must be positive');
  }
  
  // Calculate area of each face
  const topBottomArea = 2 * (length * width);      // 2 faces
  const frontBackArea = 2 * (length * height);     // 2 faces
  const leftRightArea = 2 * (width * height);      // 2 faces
  
  return topBottomArea + frontBackArea + leftRightArea;
}

/**
 * GET FACE DIMENSIONS FOR NET
 * 
 * Returns width and height of each face in the net.
 * 
 * @param {number} length - Box length (cm)
 * @param {number} width - Box width (cm)
 * @param {number} height - Box height (cm)
 * @returns {object} - Dimensions of each face
 */
function getFaceDimensions(length, width, height) {
  if (length <= 0 || width <= 0 || height <= 0) {
    throw new Error('All dimensions must be positive');
  }
  
  return {
    front: { width: length, height: height },
    back: { width: length, height: height },
    top: { width: length, height: width },
    bottom: { width: length, height: width },
    left: { width: width, height: height },
    right: { width: width, height: height }
  };
}

/**
 * VALIDATE NET PARAMETERS
 * 
 * Helper to ensure net rendering parameters are valid.
 * 
 * @param {number} length - Box length
 * @param {number} width - Box width
 * @param {number} height - Box height
 * @param {number} animationProgress - 0-1 progress
 * @returns {boolean} - True if valid
 * @throws {Error} - If invalid
 */
function validateNetParameters(length, width, height, animationProgress = 1) {
  if (length <= 0 || width <= 0 || height <= 0) {
    throw new Error('All dimensions must be positive numbers');
  }
  
  if (animationProgress < 0 || animationProgress > 1) {
    throw new Error('animationProgress must be between 0 and 1');
  }
  
  return true;
}

// ============================================================================
// EXPORT FOR USE IN OTHER MODULES
// ============================================================================

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getNetLayout,
    getNetBoundingBox,
    drawNetFace,
    drawAllNetFaces,
    drawFoldLines,
    drawCompleteNet,
    calculateNetSurfaceArea,
    getFaceDimensions,
    validateNetParameters
  };
}
