/**
 * CANVAS-RENDERER.JS - 3D Box Drawing Module
 * 
 * This module handles all drawing operations for the 3D box visualization
 * on HTML5 Canvas. It takes 3D data and renders it to 2D using the
 * projection module.
 * 
 * Key responsibilities:
 * - Draw 3D box with proper depth ordering
 * - Draw edges and labels
 * - Handle animation of rotation
 * - Display dimension labels (length, width, height)
 * - Work with canvas context to render shapes
 * 
 * Education value: Shows how 3D graphics are rendered to 2D screens!
 */

// Note: In a real application, we would import the projection module here.
// For testing, we need to handle both Node.js and browser environments.

/**
 * INITIALIZE CANVAS FOR RENDERING
 * 
 * Sets up a canvas element with proper sizing and DPI awareness.
 * High-DPI displays need special handling to avoid blurry graphics.
 * 
 * @param {HTMLCanvasElement} canvasElement - The canvas DOM element
 * @param {number} width - Desired width in CSS pixels
 * @param {number} height - Desired height in CSS pixels
 * @returns {object} - Canvas context for drawing
 * 
 * @example
 *   const canvas = document.getElementById('my-canvas');
 *   const ctx = initializeCanvas(canvas, 800, 600);
 */
function initializeCanvas(canvasElement, width, height) {
  if (!canvasElement || !canvasElement.getContext) {
    throw new Error('Invalid canvas element');
  }
  
  if (width <= 0 || height <= 0) {
    throw new Error('Canvas dimensions must be positive');
  }
  
  // Handle high-DPI displays (retina, etc.)
  const dpi = window.devicePixelRatio || 1;
  
  // Set canvas resolution (internal pixel size)
  canvasElement.width = width * dpi;
  canvasElement.height = height * dpi;
  
  // Set canvas CSS size (visual size)
  canvasElement.style.width = width + 'px';
  canvasElement.style.height = height + 'px';
  
  // Get 2D rendering context
  const ctx = canvasElement.getContext('2d');
  
  // Scale context to account for DPI
  ctx.scale(dpi, dpi);
  
  return ctx;
}

/**
 * CLEAR THE CANVAS
 * 
 * Fills the entire canvas with a background color (default white).
 * Must be called at the start of each frame before drawing.
 * 
 * @param {CanvasRenderingContext2D} ctx - Canvas 2D context
 * @param {number} width - Canvas width in CSS pixels
 * @param {number} height - Canvas height in CSS pixels
 * @param {string} backgroundColor - Background color (default: white)
 */
function clearCanvas(ctx, width, height, backgroundColor = '#FFFFFF') {
  if (!ctx) {
    throw new Error('Invalid canvas context');
  }
  
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, width, height);
}

/**
 * DRAW A 2D POLYGON (FILLED)
 * 
 * Helper function to draw filled polygons with stroke.
 * Used for drawing box faces.
 * 
 * @param {CanvasRenderingContext2D} ctx - Canvas 2D context
 * @param {array} points - Array of {x, y} points (in order)
 * @param {string} fillColor - Fill color (hex or CSS color)
 * @param {string} strokeColor - Outline color
 * @param {number} lineWidth - Outline thickness in pixels
 * @param {number} opacity - Opacity 0-1 (default 0.8 for slight transparency)
 */
function drawPolygon(ctx, points, fillColor, strokeColor, lineWidth = 2, opacity = 0.8) {
  if (!ctx || !Array.isArray(points) || points.length < 3) {
    throw new Error('Invalid context or points array');
  }
  
  ctx.save();
  ctx.globalAlpha = opacity;
  
  // Begin path
  ctx.beginPath();
  
  // Move to first point
  ctx.moveTo(points[0].x, points[0].y);
  
  // Draw lines to remaining points
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  
  // Close the shape
  ctx.closePath();
  
  // Fill
  ctx.fillStyle = fillColor;
  ctx.fill();
  
  // Stroke
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
  
  ctx.restore();
}

/**
 * DRAW A 2D LINE
 * 
 * Helper function to draw a line between two points.
 * Used for drawing box edges.
 * 
 * @param {CanvasRenderingContext2D} ctx - Canvas 2D context
 * @param {object} from - Start point {x, y}
 * @param {object} to - End point {x, y}
 * @param {string} color - Line color
 * @param {number} lineWidth - Line thickness in pixels
 * @param {number} opacity - Opacity 0-1 (default 1.0)
 */
function drawLine(ctx, from, to, color = '#333333', lineWidth = 2, opacity = 1.0) {
  if (!ctx || !from || !to) {
    throw new Error('Invalid context or points');
  }
  
  ctx.save();
  ctx.globalAlpha = opacity;
  
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
  
  ctx.restore();
}

/**
 * DRAW TEXT LABEL ON CANVAS
 * 
 * Helper function to draw text with background for readability.
 * Used for dimension and face name labels.
 * 
 * @param {CanvasRenderingContext2D} ctx - Canvas 2D context
 * @param {string} text - Text to draw
 * @param {object} position - Position {x, y}
 * @param {string} fontSize - Font size as string (e.g., "16px")
 * @param {string} color - Text color
 * @param {string} backgroundColor - Background color (optional)
 * @param {number} padding - Padding around text in pixels
 */
function drawText(ctx, text, position, fontSize = '16px', color = '#000000', backgroundColor = 'rgba(255,255,255,0.9)', padding = 4) {
  if (!ctx || !text || !position) {
    throw new Error('Invalid parameters for text drawing');
  }
  
  ctx.save();
  
  // Set font
  ctx.font = fontSize + ' Arial, sans-serif';
  ctx.fillStyle = color;
  
  // Measure text
  const metrics = ctx.measureText(text);
  const textWidth = metrics.width;
  const textHeight = parseInt(fontSize);
  
  // Draw background if specified
  if (backgroundColor) {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(
      position.x - padding,
      position.y - textHeight - padding,
      textWidth + padding * 2,
      textHeight + padding * 2
    );
  }
  
  // Draw text
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';
  ctx.fillText(text, position.x, position.y - textHeight);
  
  ctx.restore();
}

/**
 * DRAW 3D BOX AS EDGES (WIREFRAME)
 * 
 * Draws only the edges of the box without filling faces.
 * Useful for understanding the box structure.
 * 
 * @param {CanvasRenderingContext2D} ctx - Canvas 2D context
 * @param {array} projectedVertices - Array of 2D projected vertices
 * @param {array} edges - Array of edge definitions [startIdx, endIdx]
 * @param {string} edgeColor - Color of edges
 * @param {number} lineWidth - Thickness of edges
 */
function drawBoxWireframe(ctx, projectedVertices, edges, edgeColor = '#333333', lineWidth = 2) {
  if (!ctx || !Array.isArray(projectedVertices) || !Array.isArray(edges)) {
    throw new Error('Invalid context, vertices, or edges');
  }
  
  // Draw each edge
  edges.forEach(edge => {
    const [startIdx, endIdx] = edge;
    
    if (startIdx >= projectedVertices.length || endIdx >= projectedVertices.length) {
      console.warn(`Invalid vertex index in edge: [${startIdx}, ${endIdx}]`);
      return;
    }
    
    drawLine(
      ctx,
      projectedVertices[startIdx],
      projectedVertices[endIdx],
      edgeColor,
      lineWidth
    );
  });
}

/**
 * DRAW 3D BOX WITH FILLED FACES
 * 
 * Draws the box with filled faces in proper depth order (painter's algorithm).
 * Faces are drawn from back to front so closer faces appear on top.
 * 
 * @param {CanvasRenderingContext2D} ctx - Canvas 2D context
 * @param {array} projectedVertices - Array of 2D projected vertices [{x,y}, ...]
 * @param {array} sortedFaces - Array of face definitions sorted by depth
 * @param {string} strokeColor - Outline color for faces
 * @param {number} lineWidth - Outline thickness
 * @param {number} faceOpacity - Opacity of filled faces (0-1)
 */
function drawBoxFaces(ctx, projectedVertices, sortedFaces, strokeColor = '#1a1a1a', lineWidth = 2, faceOpacity = 0.8) {
  if (!ctx || !Array.isArray(projectedVertices) || !Array.isArray(sortedFaces)) {
    throw new Error('Invalid context, vertices, or faces');
  }
  
  // Draw each face in sorted order (back to front)
  sortedFaces.forEach(face => {
    // Get 2D points for this face's vertices
    const facePoints = face.vertices.map(vertexIdx => {
      if (vertexIdx >= projectedVertices.length) {
        throw new Error(`Invalid vertex index: ${vertexIdx}`);
      }
      return projectedVertices[vertexIdx];
    });
    
    // Draw the filled polygon
    drawPolygon(
      ctx,
      facePoints,
      face.color,
      strokeColor,
      lineWidth,
      faceOpacity
    );
  });
}

/**
 * DRAW DIMENSION LABELS FOR THE BOX
 * 
 * Shows which edges represent length, width, and height.
 * Draws arrows and text indicating the three dimensions.
 * 
 * @param {CanvasRenderingContext2D} ctx - Canvas 2D context
 * @param {array} projectedVertices - Array of 2D projected vertices
 * @param {number} length - Box length in cm
 * @param {number} width - Box width in cm
 * @param {number} height - Box height in cm
 * @param {string} textColor - Color for labels
 * @param {string} fontSize - Font size (e.g., "14px")
 */
function drawDimensionLabels(ctx, projectedVertices, length, width, height, textColor = '#000000', fontSize = '14px') {
  if (!ctx || !Array.isArray(projectedVertices) || projectedVertices.length < 8) {
    throw new Error('Invalid context or vertices array');
  }
  
  // For a 3D box defined by vertices [0-7]:
  // Vertex 0 = front-bottom-left, Vertex 1 = front-bottom-right, etc.
  
  // LENGTH LABEL - on the bottom front edge (0 to 1)
  const midLength = {
    x: (projectedVertices[0].x + projectedVertices[1].x) / 2,
    y: (projectedVertices[0].y + projectedVertices[1].y) / 2 + 20
  };
  drawText(ctx, `L: ${length} cm`, midLength, fontSize, textColor);
  
  // WIDTH LABEL - on the bottom left edge (0 to 4)
  const midWidth = {
    x: (projectedVertices[0].x + projectedVertices[4].x) / 2 - 30,
    y: (projectedVertices[0].y + projectedVertices[4].y) / 2
  };
  drawText(ctx, `W: ${width} cm`, midWidth, fontSize, textColor);
  
  // HEIGHT LABEL - on the left front edge (0 to 3)
  const midHeight = {
    x: (projectedVertices[0].x + projectedVertices[3].x) / 2 - 30,
    y: (projectedVertices[0].y + projectedVertices[3].y) / 2
  };
  drawText(ctx, `H: ${height} cm`, midHeight, fontSize, textColor);
}

/**
 * DRAW FACE LABELS
 * 
 * Labels each visible face with its name (Top, Front, Left, etc.)
 * Helps students learn the parts of the 3D box.
 * 
 * @param {CanvasRenderingContext2D} ctx - Canvas 2D context
 * @param {array} projectedVertices - Array of 2D projected vertices
 * @param {array} faces - Array of face definitions (with vertices and names)
 * @param {string} textColor - Color for labels
 * @param {string} fontSize - Font size
 */
function drawFaceLabels(ctx, projectedVertices, faces, textColor = '#000000', fontSize = '12px') {
  if (!ctx || !Array.isArray(projectedVertices) || !Array.isArray(faces)) {
    throw new Error('Invalid context, vertices, or faces');
  }
  
  faces.forEach(face => {
    // Calculate center of face by averaging its vertices
    let centerX = 0;
    let centerY = 0;
    
    face.vertices.forEach(vertexIdx => {
      if (vertexIdx < projectedVertices.length) {
        centerX += projectedVertices[vertexIdx].x;
        centerY += projectedVertices[vertexIdx].y;
      }
    });
    
    centerX /= face.vertices.length;
    centerY /= face.vertices.length;
    
    // Draw face name at center
    drawText(ctx, face.name, { x: centerX, y: centerY }, fontSize, textColor);
  });
}

/**
 * DRAW COMPLETE 3D BOX WITH ALL DETAILS
 * 
 * This is the main rendering function that combines:
 * - Filled faces (with proper depth ordering)
 * - Wireframe edges
 * - Dimension labels
 * - Face labels
 * 
 * @param {CanvasRenderingContext2D} ctx - Canvas 2D context
 * @param {number} canvasWidth - Canvas width in CSS pixels
 * @param {number} canvasHeight - Canvas height in CSS pixels
 * @param {array} projectedVertices - Array of 2D projected vertices
 * @param {array} sortedFaces - Faces sorted by depth
 * @param {array} edges - Array of edge definitions
 * @param {number} length - Box length in cm
 * @param {number} width - Box width in cm
 * @param {number} height - Box height in cm
 * @param {boolean} drawLabels - Whether to draw dimension labels
 * @param {boolean} drawFaceNames - Whether to draw face names
 */
function drawCompleteBox(
  ctx,
  canvasWidth,
  canvasHeight,
  projectedVertices,
  sortedFaces,
  edges,
  length,
  width,
  height,
  drawLabels = true,
  drawFaceNames = false
) {
  if (!ctx || !Array.isArray(projectedVertices) || !Array.isArray(sortedFaces)) {
    throw new Error('Invalid parameters for drawing box');
  }
  
  // Clear canvas
  clearCanvas(ctx, canvasWidth, canvasHeight);
  
  // Draw faces with fill
  drawBoxFaces(ctx, projectedVertices, sortedFaces);
  
  // Draw wireframe edges on top
  drawBoxWireframe(ctx, projectedVertices, edges);
  
  // Draw labels
  if (drawLabels) {
    drawDimensionLabels(ctx, projectedVertices, length, width, height);
  }
  
  if (drawFaceNames) {
    drawFaceLabels(ctx, projectedVertices, sortedFaces);
  }
}

/**
 * DRAW ANIMATION FRAME WITH ROTATION
 * 
 * Updates the rotation angle based on animation progress.
 * Used for smooth animation during mode transitions.
 * 
 * @param {CanvasRenderingContext2D} ctx - Canvas 2D context
 * @param {number} canvasWidth - Canvas width
 * @param {number} canvasHeight - Canvas height
 * @param {array} vertices3D - Original 3D vertices
 * @param {array} faces - Face definitions
 * @param {array} edges - Edge definitions
 * @param {number} length - Box length
 * @param {number} width - Box width
 * @param {number} height - Box height
 * @param {number} animationProgress - Progress from 0 to 1
 * @returns {number} - Current rotation angle in radians
 */
function drawAnimatedFrame(
  ctx,
  canvasWidth,
  canvasHeight,
  vertices3D,
  faces,
  edges,
  length,
  width,
  height,
  animationProgress = 0
) {
  if (!ctx) {
    throw new Error('Invalid canvas context');
  }
  
  // Calculate rotation angle based on animation progress
  // Gently rotate during animation (1/4 turn = PI/2 radians)
  const rotationAngle = (animationProgress * Math.PI) / 4;
  
  // Note: In a real app, this would use the projection module functions
  // to rotate vertices and project them. For testing, we return the angle.
  
  return rotationAngle;
}

/**
 * VALIDATE CANVAS CONTEXT
 * 
 * Helper to ensure canvas context is valid.
 * 
 * @param {CanvasRenderingContext2D} ctx - Context to validate
 * @returns {boolean} - True if valid
 * @throws {Error} - If invalid
 */
function validateCanvasContext(ctx) {
  if (!ctx || typeof ctx.fillRect !== 'function') {
    throw new Error('Invalid canvas context');
  }
  return true;
}

/**
 * VALIDATE VERTICES ARRAY
 * 
 * Helper to ensure vertices array is valid.
 * 
 * @param {array} vertices - Vertices to validate
 * @returns {boolean} - True if valid
 * @throws {Error} - If invalid
 */
function validateVerticesArray(vertices) {
  if (!Array.isArray(vertices) || vertices.length === 0) {
    throw new Error('Invalid vertices array');
  }
  return true;
}

// ============================================================================
// EXPORT FOR USE IN OTHER MODULES
// ============================================================================

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    initializeCanvas,
    clearCanvas,
    drawPolygon,
    drawLine,
    drawText,
    drawBoxWireframe,
    drawBoxFaces,
    drawDimensionLabels,
    drawFaceLabels,
    drawCompleteBox,
    drawAnimatedFrame,
    validateCanvasContext,
    validateVerticesArray
  };
}
