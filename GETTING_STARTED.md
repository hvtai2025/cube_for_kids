# 🚀 How to Start the Application

## Option 1: Open in Browser (Recommended for Learning)

### Quick Start - No Installation Required

1. **Open the application file directly:**
   ```bash
   # macOS/Linux
   open index.html
   
   # Windows
   start index.html
   
   # Or use any web browser and navigate to the file
   ```

2. **You should see:**
   - Interactive 3D box visualization
   - Dimension sliders (Length, Width, Height)
   - Real-time calculations of Surface Area & Volume
   - Mode toggle between 3D view and Net pattern
   - Quick preset buttons (Cube, Tall Box, Wide Box, Thin Box)

3. **Try it out:**
   - Drag the sliders to change dimensions
   - Click "3D Box" or "Net Pattern" to switch views
   - Click preset buttons to quickly set common shapes
   - Watch the surface area and volume update automatically

## Option 2: Use a Local Web Server (Better for Development)

If you want hot-reload and better debugging:

```bash
# Using Python 3
python -m http.server 8000

# Using Python 2
python -m SimpleHTTPServer 8000

# Using Node.js http-server
npx http-server

# Using PHP
php -S localhost:8000
```

Then open: **http://localhost:8000**

## Option 3: Run Unit Tests (For Developers)

Test the core modules that power the application:

```bash
# Run Phase 1 tests (Math module - 49 tests)
node js/test/geometry.test.js

# Run Phase 2 tests (3D Rendering - 48 tests)
node js/test/phase2.test.js

# Run Phase 3 tests (Net Visualization - 53 tests)
node js/test/phase3.test.js

# Run Phase 4 tests (User Interaction - 93 tests)
node js/test/phase4.test.js

# Run Phase 5 tests (UI Integration - 78 tests)
node js/test/phase5.test.js
```

**Result:** 321 tests passing ✅ (100% success rate)

## What You're Learning

The application teaches:

### 📐 **Geometry Concepts**
- **Surface Area**: Total area of all 6 faces
  - Formula: SA = 2(lw + lh + wh)
- **Volume**: How much space the box takes up
  - Formula: V = l × w × h
- **Face Areas**: Individual face dimensions
- **Cube Detection**: Special case when L = W = H

### 🎨 **3D Graphics**
- **Isometric Projection**: Converting 3D to 2D for display
- **Hidden Surface Removal**: Drawing faces in correct order (painter's algorithm)
- **Transformations**: Rotating and scaling objects

### 💻 **Software Architecture**
- **Modular Design**: Each feature in its own file
- **State Management**: Central app state with unidirectional data flow
- **Event Handling**: Responding to user interactions
- **Rendering Pipeline**: From calculation to display

## File Structure

```
cube_for_kids/
├── index.html                    ← START HERE (Browser app)
├── README.md                     ← Overview
├── ARCHITECTURE.md               ← System design details
├── PROJECT_STATUS.md             ← Development progress
│
├── js/
│   ├── main.js                   ← App initialization
│   ├── math/
│   │   └── geometry.js           ← Math calculations (Phase 1)
│   ├── rendering/
│   │   ├── 3d-projection.js      ← 3D math (Phase 2)
│   │   ├── canvas-renderer.js    ← Drawing primitives (Phase 2)
│   │   └── net-renderer.js       ← Net unfolding (Phase 3)
│   ├── controllers/
│   │   ├── interaction-handler.js ← Event handlers (Phase 4)
│   │   └── app-integrator.js     ← Coordination (Phase 5)
│   ├── test/
│   │   ├── geometry.test.js      ← Phase 1 tests (49 tests)
│   │   ├── phase2.test.js        ← Phase 2 tests (48 tests)
│   │   ├── phase3.test.js        ← Phase 3 tests (53 tests)
│   │   ├── phase4.test.js        ← Phase 4 tests (93 tests)
│   │   └── phase5.test.js        ← Phase 5 tests (78 tests)
│   └── utils/
│       └── constants.js          ← Config & colors
│
└── test-runner.html              ← Alternative test viewer
```

## Troubleshooting

### Issue: "File not found" or blank page
**Solution:** Make sure you're in the `/home/hvt/work/cube_for_kids` directory and open `index.html`

### Issue: Canvas not showing
**Solution:** Check browser console (F12) for JavaScript errors. Make sure all `js/*.js` files exist.

### Issue: Sliders not working
**Solution:** 
1. Clear browser cache (Ctrl+Shift+Delete)
2. Reload the page
3. Try a different browser

### Issue: Want to modify the code
**Solution:** 
1. Edit `js/math/geometry.js` for math formulas
2. Edit `js/rendering/canvas-renderer.js` for visuals
3. Edit `index.html` for UI layout
4. Reload browser after changes

## Next Steps for Learning

1. **Start simple:** Adjust the sliders and observe how Surface Area & Volume change
2. **Understand the formula:** Try to predict the surface area before calculating
3. **Compare shapes:** Use presets to compare cube vs tall vs wide boxes
4. **Read the code:** Open `js/math/geometry.js` to see the math implementation
5. **Run tests:** Execute the unit tests to see what's being tested
6. **Modify and experiment:** Change values in the code to see different behaviors

## Educational Resources

- **ARCHITECTURE.md** - Learn how all modules fit together
- **PROJECT_STATUS.md** - See what's been built
- **js/math/geometry.js** - Pure math with extensive comments
- **js/test/** - Over 300 test cases showing expected behavior

---

**Ready to learn?** Open `index.html` in your browser! 🎓
