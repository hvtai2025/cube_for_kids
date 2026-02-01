# Cube for Kids - Quick Start Guide

Educational web application for grade 5 students learning about rectangular prisms and cubes.

## ✅ Current Status: Phase 1 & Phase 2 Complete

- **97 Unit Tests Passing** (100% success rate)
- **3,234 Lines of Code** (well-commented for education)
- **8 Core Modules** (math, rendering, state management)
- **Production Ready** (for Phase 3+)

## 📂 Quick File Reference

### Core Application
- `js/main.js` - Application initialization and state management
- `js/math/geometry.js` - All mathematical calculations
- `js/rendering/3d-projection.js` - 3D to 2D isometric projection
- `js/rendering/canvas-renderer.js` - Canvas drawing functions
- `js/utils/constants.js` - Configuration (colors, sizes, animations)

### Testing
- `js/test/geometry.test.js` - Phase 1 tests (49 tests)
- `js/test/phase2.test.js` - Phase 2 tests (48 tests)
- `test-runner.html` - Browser-based test viewer

### Documentation
- `ARCHITECTURE.md` - Complete system design
- `PROJECT_STATUS.md` - Detailed project status
- `TEST_RESULTS_PHASE1.md` - Phase 1 test report
- `TEST_RESULTS_PHASE2.md` - Phase 2 test report

## 🚀 Running Tests

```bash
# Run Phase 1 math tests
node js/test/geometry.test.js

# Run Phase 2 rendering tests
node js/test/phase2.test.js

# Open browser test viewer
open test-runner.html  (or use any browser)
```

## 📊 What's Implemented

### Phase 1: Math Foundation ✅
- Surface area calculations (total & lateral)
- Volume calculation
- Face area breakdown
- Cube detection
- Input validation
- State management

### Phase 2: 3D Rendering ✅
- Isometric projection (3D → 2D)
- Box geometry (vertices, edges, faces)
- Y-axis rotation
- Depth sorting (painter's algorithm)
- Canvas drawing primitives
- Dimension labeling

### Phase 3: Net Visualization (Ready to Start)
- Unfold box into flat net
- Fold/unfold animation
- Face labeling in net

### Phase 4: User Interaction (Ready to Start)
- Dimension sliders
- Mode toggle button
- Event coordination

### Phase 5: UI & Integration (Ready to Start)
- HTML structure
- CSS styling
- End-to-end integration

## 🧮 Math Formulas Implemented

```
Total Surface Area = 2(lw + lh + wh)
Lateral Surface Area = 2h(l + w)
Volume = l × w × h
```

## 🎨 3D Graphics Approach

Uses **isometric projection** for:
- Educational clarity
- Simple math (no complex perspective)
- Clean, parallel-line appearance
- Easy to understand for grade 5

## 📝 Code Examples

### Calculate Surface Area
```javascript
const surfaceArea = calculateSurfaceArea(6, 4, 3);  // 108 cm²
```

### Project 3D Point to 2D
```javascript
const point3D = { x: 3, y: 2, z: 1 };
const point2D = project3DTo2D(point3D, 50, 50, 400, 300);
```

### Get Box Structure
```javascript
const vertices = getBoxVertices(6, 4, 3);  // 8 vertices
const edges = getBoxEdges();               // 12 edges
const faces = getBoxFaces();               // 6 faces
```

## 🧪 Test Results

| Phase | Tests | Pass | Fail | Status |
|-------|-------|------|------|--------|
| 1: Math | 49 | 49 | 0 | ✅ |
| 2: Rendering | 48 | 48 | 0 | ✅ |
| **Total** | **97** | **97** | **0** | **✅** |

## 🛠 Development Workflow

1. **Read Architecture** - See `ARCHITECTURE.md` for design
2. **Run Tests** - Verify current setup works
3. **Write Tests First** - TDD approach for new features
4. **Implement Code** - Follow patterns in existing modules
5. **Run Tests** - Verify implementation
6. **Update Docs** - Keep documentation current

## 📚 Key Design Patterns

### Pure Functions
Math module uses pure functions (no side effects):
```javascript
function calculateVolume(l, w, h) {
  return l * w * h;  // Always same result for same input
}
```

### Unidirectional Data Flow
```
User Input → State Update → Calculations → Rendering → Display
```

### Modular Architecture
- Each module has single responsibility
- Clear interfaces between modules
- Testable in isolation

## 🎓 Educational Focus

- **Extensive Comments** - Explains "why" not just "what"
- **Real-world Analogies** - "Wrapping paper" for surface area
- **Student-friendly Names** - Descriptive variables and functions
- **Error Messages** - Clear feedback for debugging

## 🔗 Dependencies

```
main.js (entry point)
  ├── geometry.js (math calculations)
  ├── 3d-projection.js (3D→2D transform)
  ├── canvas-renderer.js (canvas drawing)
  └── constants.js (configuration)
```

## 💡 Next Steps

To continue development to Phase 3:

1. Create `js/rendering/net-renderer.js`
2. Implement `drawUnfoldedNet()` function
3. Create `js/test/phase3.test.js`
4. Write tests first (TDD)
5. Implement net visualization
6. Run all tests

## 📞 Quick Reference

| Need | File | Reason |
|------|------|--------|
| Add color | `js/utils/constants.js` | Centralized config |
| Change math | `js/math/geometry.js` | All calculations here |
| Canvas size | `js/utils/constants.js` | SIZES object |
| Add function | New in `js/rendering/` | Modular organization |
| Run test | `node js/test/[name].test.js` | Node.js runner |

## ⚠️ Important Notes

- **Vanilla JavaScript Only** - No frameworks (intentional for education)
- **TDD Approach** - Write tests before code
- **100% Test Pass Rate** - Maintain this standard
- **Extensive Comments** - Keep code understandable for students
- **Error Handling** - Validate all inputs

## 📄 License & Attribution

Educational project created February 1, 2026

---

**Ready to build Phase 3?** Check `ARCHITECTURE.md` for the Net Visualization module design!
