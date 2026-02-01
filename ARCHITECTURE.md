# Cube for Kids - High-Level Architecture & Implementation Plan

## 1. PROJECT OVERVIEW

**Application Purpose:** Interactive 3D visualization tool for grade 5 students to understand rectangular prisms and cubes through dynamic visualization, real-time calculation, and net unfolding.

**Technology Stack:**
- HTML5 (semantic structure)
- Vanilla JavaScript (no frameworks - for code clarity and educational value)
- CSS (styling + optional CSS 3D for demonstrations)
- HTML5 Canvas (2D rendering for 3D box projection and net)

**Design Philosophy:**
- Clear separation of concerns (Math, Rendering, UI)
- Descriptive naming suitable for educational code
- Extensive comments for learner understanding
- Modular architecture for easy extension

---

## 2. SYSTEM ARCHITECTURE DIAGRAM

```
┌─────────────────────────────────────────────────────────────┐
│                    USER INTERFACE LAYER                     │
│  (HTML + CSS styling, DOM elements, event listeners)        │
├─────────────────────────────────────────────────────────────┤
│              INTERACTION CONTROLLER LAYER                   │
│  (Event handling, state management, coordination)           │
├──────────────────┬──────────────────┬──────────────────────┤
│  MATH MODULE     │  RENDERING       │  3D PROJECTION      │
│  (Calculations)  │  MODULE          │  MODULE             │
│                  │  (Canvas drawing)│  (Transformation)   │
├──────────────────┴──────────────────┴──────────────────────┤
│                  SHARED DATA MODEL                          │
│  (Box dimensions, mode state, animation state)              │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. FILE AND FOLDER STRUCTURE

```
cube_for_kids/
│
├── index.html                    # Main entry point
├── styles.css                    # All styling (layout, colors, responsive)
│
├── js/
│   ├── main.js                   # Application initialization and state management
│   ├── math/
│   │   └── geometry.js           # All mathematical calculations
│   ├── rendering/
│   │   ├── canvas-renderer.js    # Canvas drawing functions
│   │   ├── 3d-projection.js      # 3D to 2D projection logic
│   │   └── net-renderer.js       # Unfolded net drawing
│   ├── interaction/
│   │   ├── ui-controller.js      # Event listeners and UI updates
│   │   ├── slider-handler.js     # Dimension slider management
│   │   └── mode-switcher.js      # Toggle between folded/unfolded
│   └── utils/
│       └── constants.js          # Colors, sizes, configuration constants
│
├── ARCHITECTURE.md               # This file (design documentation)
└── README.md                     # User-facing documentation
```

---

## 4. DETAILED MODULE DESCRIPTIONS

### 4.1 MATH MODULE (`js/math/geometry.js`)

**Responsibility:** Pure mathematical calculations with no side effects.

**Key Functions:**
- `calculateSurfaceArea(length, width, height)` → number
  - Returns total surface area (all 6 faces)
  - Formula: 2(lw + lh + wh)
  
- `calculateSurfaceAreaAround(length, width, height)` → number
  - Returns lateral surface area (4 vertical faces, excluding top/bottom)
  - Formula: 2h(l + w)
  
- `calculateVolume(length, width, height)` → number
  - Returns volume
  - Formula: l × w × h

- `getCubeFaceAreas(length, width, height)` → object
  - Returns individual face dimensions: {top, bottom, front, back, left, right}
  - Used for net visualization

- `isCube(length, width, height)` → boolean
  - Checks if all dimensions are equal (within tolerance for float comparison)

**Data Model:**
```javascript
// No internal state - all functions are pure
// All dimensions in cm (arbitrary units, displayed to user)
```

---

### 4.2 RENDERING MODULES

#### 4.2.1 3D PROJECTION MODULE (`js/rendering/3d-projection.js`)

**Responsibility:** Convert 3D coordinates to 2D canvas coordinates for isometric projection.

**Key Functions:**
- `project3DTo2D(point3D, cameraDistance, offsetX, offsetY)` → {x, y}
  - Converts 3D point {x, y, z} to 2D canvas coordinates
  - Uses isometric projection (simple, clean for educational purposes)
  - Formula: x_2d = x - z, y_2d = y + z/2 (simplified isometric)

- `getBoxVertices(length, width, height)` → array
  - Returns 8 corner vertices of box in 3D space
  - Used for drawing edges and faces

- `getBoxEdges()` → array of vertex pairs
  - Returns 12 edges connecting vertices
  - Used for drawing the wireframe

**Data Model:**
- 3D coordinates: {x, y, z} representing position in 3D space
- Assumes origin at center of box
- Returns normalized canvas coordinates based on viewport size

---

#### 4.2.2 CANVAS RENDERER (`js/rendering/canvas-renderer.js`)

**Responsibility:** Draw 3D box visualization on HTML5 Canvas.

**Key Functions:**
- `initializeCanvas(canvasElement, width, height)` → void
  - Sets up canvas with proper DPI scaling and context

- `drawFoldedBox(length, width, height, animationProgress)` → void
  - Draws 3D isometric box
  - Animates rotation with smooth transitions
  - Labels each face with name (Top, Bottom, Front, Back, Left, Right)
  - Shows dimension labels (length, width, height)
  - Parameters: animationProgress (0-1) for smooth animation

- `drawBox3DWithLabels(length, width, height, rotation)` → void
  - Core drawing function for the 3D box
  - Uses 3D projection to render faces
  - Applies perspective and depth ordering

- `drawLabels(length, width, height, rotation)` → void
  - Draws dimension lines and text labels
  - Shows which edge is length, width, height

- `clearCanvas()` → void
  - Clears canvas for redrawing

**Styling Constants:**
- Line colors, thicknesses
- Font family, sizes
- Face colors with semi-transparency
- Animation timing

---

#### 4.2.3 NET RENDERER (`js/rendering/net-renderer.js`)

**Responsibility:** Draw unfolded box net on HTML5 Canvas.

**Key Functions:**
- `drawUnfoldedNet(length, width, height, animationProgress)` → void
  - Draws flat unfolded net of the box
  - Animates unfolding transition (0-1 progress)
  - Shows all 6 faces labeled and dimensioned

- `getNetLayout(length, width, height)` → array of face objects
  - Calculates 2D positions for each face when unfolded
  - Returns: [{faceType, position, width, height}, ...]
  - Standard net layout (cross pattern or T-pattern)

- `drawNetFace(face, canvasX, canvasY, animationProgress)` → void
  - Draws single face with label and dimensions
  - Animates position during unfold/fold transition

- `drawNetEdges()` → void
  - Draws connecting lines between faces (showing fold lines)

**Net Layout Strategy:**
- Use standard cross pattern for clarity
- Each face labeled: Top, Bottom, Front, Back, Left, Right
- Dimensions shown on each face
- Fold lines shown as dashed lines (only in folded view)

---

### 4.3 INTERACTION CONTROLLER LAYER

#### 4.3.1 UI CONTROLLER (`js/interaction/ui-controller.js`)

**Responsibility:** Manage all user interactions and coordinate between modules.

**Key Functions:**
- `updateDimensions(length, width, height)` → void
  - Called when sliders change
  - Updates math calculations
  - Triggers re-render
  - Updates displayed values

- `updateResults(length, width, height)` → void
  - Recalculates all values from math module
  - Updates DOM with new values
  - Updates display areas for:
    - Surface area (total)
    - Surface area (around/lateral)
    - Volume
    - Individual face areas

- `toggleMode()` → void
  - Switches between folded and unfolded visualization
  - Triggers animation transition

- `handleSliderInput(dimension, value)` → void
  - Validates input (min/max constraints)
  - Calls updateDimensions
  - Provides real-time feedback

- `startAnimation()` → void
  - Manages animation loop for folding/unfolding
  - Uses requestAnimationFrame for smooth transitions

- `resetToDefaults()` → void
  - Resets all dimensions to starting values

---

#### 4.3.2 SLIDER HANDLER (`js/interaction/slider-handler.js`)

**Responsibility:** Manage input sliders for dimension control.

**Key Functions:**
- `initializeSliders()` → void
  - Sets up 3 sliders (length, width, height)
  - Sets initial values, min/max, step size
  - Attaches change event listeners

- `getSliderValue(sliderId)` → number
  - Returns current value from slider

- `setSliderValue(sliderId, value)` → void
  - Sets slider to new value
  - Updates display label

- `attachSliderListeners(onChangeCallback)` → void
  - Connects all sliders to callback function

**Configuration:**
- Min: 1 cm
- Max: 20 cm
- Step: 0.5 cm (allows half-unit measurements)
- Default: Length=6, Width=4, Height=3

---

#### 4.3.3 MODE SWITCHER (`js/interaction/mode-switcher.js`)

**Responsibility:** Manage folded/unfolded visualization state.

**Key Functions:**
- `initializeModeSwitcher()` → void
  - Sets up toggle button
  - Attaches click listener

- `getCurrentMode()` → string
  - Returns "folded" or "unfolded"

- `switchMode()` → void
  - Toggles between modes
  - Triggers animation
  - Updates button visual state

- `setAnimationDuration(milliseconds)` → void
  - Controls speed of fold/unfold animation
  - Default: 1000ms (slow, easy to follow)

---

### 4.4 MAIN APPLICATION (`js/main.js`)

**Responsibility:** Initialize app, manage global state, coordinate modules.

**Key Components:**
- Application state object:
  ```javascript
  appState = {
    dimensions: {length: 6, width: 4, height: 3},
    mode: 'folded', // or 'unfolded'
    isAnimating: false,
    animationProgress: 0
  }
  ```

- `initializeApp()` → void
  - Called on page load
  - Initializes all modules
  - Sets up event listeners
  - Performs initial render

- `updateAppState(newState)` → void
  - Updates global state object
  - Triggers appropriate re-renders
  - Notifies all modules of changes

- `renderFrame()` → void
  - Main animation loop
  - Updates animation progress
  - Calls appropriate renderer
  - Schedules next frame

---

### 4.5 UTILITIES (`js/utils/constants.js`)

**Responsibility:** Centralized configuration and constants.

**Content:**
```javascript
// Colors
COLORS.BOX_FACE = '#87CEEB'      // Light blue
COLORS.BOX_EDGE = '#333333'      // Dark gray
COLORS.LABEL_TEXT = '#000000'    // Black
COLORS.TOP_FACE = '#FF6B6B'      // Red
COLORS.BOTTOM_FACE = '#4ECDC4'   // Teal
COLORS.SIDE_FACES = '#95E1D3'    // Mint

// Sizes
SIZES.CANVAS_WIDTH = 800
SIZES.CANVAS_HEIGHT = 600
SIZES.FONT_LABEL = '18px'
SIZES.FONT_DIMENSION = '14px'
SIZES.LINE_WIDTH = 2

// Slider Config
SLIDER_CONFIG = {
  MIN_VALUE: 1,
  MAX_VALUE: 20,
  STEP: 0.5,
  DEFAULT_LENGTH: 6,
  DEFAULT_WIDTH: 4,
  DEFAULT_HEIGHT: 3
}

// Animation
ANIMATION_DURATION = 1000 // milliseconds
```

---

## 5. DATA FLOW ARCHITECTURE

### 5.1 User Input → Calculation → Rendering → Display

```
┌─────────────────────────────────────────────────────────┐
│ USER ACTION (slider movement or mode toggle)            │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ UI CONTROLLER (Validation & State Update)               │
│ - Validate input range                                  │
│ - Update appState                                       │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ MATH MODULE (Pure Calculations)                         │
│ - Surface area calculation                              │
│ - Volume calculation                                    │
│ - Face dimensions                                       │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ RENDERING MODULES (Draw on Canvas)                      │
│ - 3D projection calculation                             │
│ - Canvas drawing (folded or unfolded)                   │
│ - Animation management                                  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ DOM UPDATE (Display Results)                            │
│ - Update calculated values display                      │
│ - Update formula displays                               │
│ - Update button states                                  │
└─────────────────────────────────────────────────────────┘
```

### 5.2 State Management

**Global State Lives In:** `main.js` appState object

**When State Changes:**
1. Event listener triggered (slider or button)
2. Event handler calls appropriate UI controller function
3. UI controller updates appState via `updateAppState()`
4. Dependent calculations re-run (math module)
5. Renderer called with new data
6. Canvas redrawn
7. DOM text values updated

**Unidirectional Flow:** User Input → State → Calculation → Rendering

---

## 6. USER INTERFACE LAYOUT (HTML Structure)

```
┌──────────────────────────────────────────────────────────┐
│  HEADER: "Learn About Boxes & Cubes"                    │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  LEFT COLUMN (40%)          RIGHT COLUMN (60%)          │
│  ┌─────────────────────┐   ┌─────────────────────────┐ │
│  │ CONTROLS            │   │ CANVAS VISUALIZATION    │ │
│  │                     │   │ (3D Box or Net)         │ │
│  │ Length: [——|—]6cm   │   │ [Canvas Element]        │ │
│  │ Width:  [—|——]4cm   │   │ [Canvas Element]        │ │
│  │ Height: [—|—]3cm    │   │                         │ │
│  │                     │   │ [Toggle Button]         │ │
│  │ [Mode Toggle Btn]   │   │ "Unfold the Box"        │ │
│  │                     │   │                         │ │
│  └─────────────────────┘   └─────────────────────────┘ │
│                                                          │
│  BOTTOM SECTION (Full Width)                           │
│  ┌──────────────────────────────────────────────────┐  │
│  │ FORMULAS & CALCULATIONS                          │  │
│  │                                                  │  │
│  │ Total Surface Area:   2(lw + lh + wh) = 168 cm² │  │
│  │ Surface Around:       2h(l + w) = 60 cm²        │  │
│  │ Volume:               l × w × h = 72 cm³        │  │
│  │                                                  │  │
│  │ [Simple explanations: "Surface area is the      │  │
│  │  paper wrapping around the box..."]             │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

## 7. ANIMATION STRATEGY

### 7.1 Fold/Unfold Transition

**Mechanism:**
- Use `animationProgress` variable (0.0 → 1.0)
- Updates via `requestAnimationFrame` for smooth 60fps
- Duration: ~1 second (configurable in constants)

**Implementation:**
1. Animation loop runs each frame
2. animationProgress incremented based on elapsed time
3. Renderer receives animationProgress value
4. Each face position interpolated:
   - In folded mode: faces move toward center
   - In unfolded mode: faces move toward net positions
5. When animationProgress reaches 1.0, animation ends

**Interpolation Formula:**
```
// Linear easing for educational simplicity
currentValue = startValue + (endValue - startValue) * animationProgress
```

---

## 8. RESPONSIVE DESIGN CONSIDERATIONS

- **Desktop Focus:** Primary target is classroom projection/desktop
- **Tablet Support:** Touch-friendly sliders, larger text
- **Mobile:** Optional, canvas scales but may be cramped

**CSS Strategy:**
- Flexible grid layout (flexbox)
- Canvas scales responsively
- Font sizes in relative units (rem/em)
- Media queries for different screen sizes

---

## 9. ACCESSIBILITY & EDUCATIONAL DESIGN

### 9.1 Visual Design
- **High Contrast:** Dark text on light backgrounds
- **Large Text:** Minimum 18px for main content
- **Color Safety:** Avoid red-green only distinction
- **Simple Fonts:** Sans-serif (Arial, Helvetica, system fonts)

### 9.2 Learning Support
- **Tooltips:** Hover hints explaining terminology
- **Simple Language:** "wrapping paper" instead of "surface area"
- **Real-world Analogies:** Box model relates to actual boxes
- **Formulas Clearly Displayed:** Show both symbolic and calculated results

### 9.3 Code Clarity
- **Variable Names:** `surfaceAreaTotal`, `volumeCubicCentimeters`
- **Function Names:** `calculateSurfaceArea()`, `drawFoldedBox()`
- **Comments:** Explain "why" not just "what"
- **Constants Grouped:** Related values in same object

---

## 10. EXTENSION POINTS & FUTURE ENHANCEMENTS

**Built-in for Easy Extension:**

1. **Additional 3D Shapes**
   - Add pyramid, triangular prism modules
   - Reuse projection and animation system
   - New geometry module functions

2. **Different Visualization Types**
   - Add wireframe mode
   - Add filled mode with transparency
   - Add isometric grid background

3. **Interactive Learning Activities**
   - "Guess the volume" game
   - "Match boxes to formulas" quiz
   - Side panel for explanations

4. **Data Persistence**
   - Save favorite dimensions to localStorage
   - Export/share configurations

5. **Export Capabilities**
   - Download canvas as image
   - Export net as PDF for printing/crafts

---

## 11. IMPLEMENTATION ROADMAP & COPILOT GUIDANCE

### Phase 1: Foundation & Math (30 min)
**GitHub Copilot Tasks:**
- Generate `geometry.js` with all formula functions
- Add JSDoc comments explaining formulas
- Add input validation and edge case handling
- Generate unit test structure

**Instructions to Copilot:**
> "Create pure math functions for surface area, volume, and face areas. Add extensive comments explaining each formula in simple terms. Include input validation for positive numbers."

---

### Phase 2: 3D Rendering System (45 min)
**GitHub Copilot Tasks:**
- Generate `3d-projection.js` with isometric projection
- Create `canvas-renderer.js` drawing functions
- Implement box drawing with faces and edges
- Add dimension labeling

**Instructions to Copilot:**
> "Create isometric projection for converting 3D coordinates to 2D canvas. Include functions for drawing box vertices, edges, and labeled faces. Use simple mathematics suitable for education."

---

### Phase 3: Net Visualization (30 min)
**GitHub Copilot Tasks:**
- Generate `net-renderer.js`
- Create net layout calculations
- Implement face drawing for unfolded view
- Add fold line indicators

**Instructions to Copilot:**
> "Create net unfolding visualization showing all 6 faces clearly separated. Include fold lines between faces and labels for each face showing its dimensions."

---

### Phase 4: User Interaction (30 min)
**GitHub Copilot Tasks:**
- Generate `slider-handler.js` with event listeners
- Create `mode-switcher.js` toggle logic
- Generate `ui-controller.js` coordination functions
- Add input validation

**Instructions to Copilot:**
> "Create interactive sliders for length, width, height. Add event listeners to update canvas in real-time. Include a toggle button to switch between folded and unfolded modes."

---

### Phase 5: Animation & Integration (30 min)
**GitHub Copilot Tasks:**
- Generate main animation loop in `main.js`
- Create state management system
- Implement fold/unfold animation using animationProgress
- Add requestAnimationFrame integration

**Instructions to Copilot:**
> "Create smooth animation system using requestAnimationFrame. Animate transitions between folded and unfolded states over 1 second. Include easing for smooth motion."

---

### Phase 6: UI & Styling (20 min)
**GitHub Copilot Tasks:**
- Generate `styles.css` with educational-friendly colors
- Create responsive layout using flexbox
- Style for clarity and usability
- Add focus states for accessibility

**Instructions to Copilot:**
> "Create friendly, colorful CSS styling suitable for grade 5 students. Use clear colors, large text, and simple layouts. Include hover and focus states for accessibility."

---

## 12. TESTING STRATEGY

### Unit Testing Areas
- **Math Module:** Verify formulas with known values
- **Projection:** Test 3D→2D conversion correctness
- **Edge Cases:** Cube detection, minimum/maximum dimensions

### Manual Testing Checklist
- [ ] Sliders move smoothly without lag
- [ ] Values update in real-time
- [ ] Formulas display correctly
- [ ] Fold/unfold animation is smooth
- [ ] Labels remain readable at all sizes
- [ ] Mobile/tablet responsive

---

## 13. CODE STYLE GUIDELINES

**Comments Style:**
```javascript
// For grade 5 accessibility, comments explain educational concepts

// Isometric projection: Convert 3D coordinates to 2D for drawing
// We shift x left and y up based on depth (z value)
function project3DTo2D(point3D) {
  // ...
}
```

**Naming Conventions:**
- Functions: `camelCase`, verb-first: `drawFoldedBox()`, `calculateVolume()`
- Variables: `camelCase`: `surfaceAreaTotal`, `canvasWidth`
- Constants: `UPPER_SNAKE_CASE`: `MAX_DIMENSION`, `ANIMATION_DURATION`
- DOM elements: Clear IDs/classes: `#canvas-box`, `.dimension-label`

---

## 14. SUMMARY TABLE

| Component | File | Purpose | Responsibility |
|-----------|------|---------|-----------------|
| **Math** | `geometry.js` | Calculate surface area, volume | Pure calculations |
| **3D Projection** | `3d-projection.js` | Convert 3D to 2D | Coordinate transformation |
| **Box Rendering** | `canvas-renderer.js` | Draw 3D box | Visual representation |
| **Net Rendering** | `net-renderer.js` | Draw unfolded net | Unfolded visualization |
| **Sliders** | `slider-handler.js` | Manage dimension inputs | Input control |
| **Mode Toggle** | `mode-switcher.js` | Switch views | State toggling |
| **UI Control** | `ui-controller.js` | Coordinate interactions | Event handling |
| **Main App** | `main.js` | Initialize & state | Orchestration |
| **Constants** | `constants.js` | Configuration | Centralized config |
| **Styling** | `styles.css` | Layout & colors | Visual design |
| **Markup** | `index.html` | HTML structure | Content delivery |

---

**Document Version:** 1.0  
**Created:** February 1, 2026  
**Status:** Ready for Implementation
