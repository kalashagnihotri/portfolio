# SkillNetwork3D Component

## Overview

A fully interactive 3D skill network visualization built with `react-force-graph-3d`, Three.js, and GSAP animations. Features a central "Kalash" node connected to all skill nodes fetched dynamically from Firestore.

## Architecture

```
components/SkillNetwork3D/
├── SkillNetwork3D.jsx        # Main 3D graph component
├── useSkillData.js            # Firestore data fetching hook
├── SkillNodeMaterial.js       # Three.js material utilities
├── index.js                   # Component exports
└── animations/
    ├── networkEntrance.js     # Entrance animation timeline
    ├── nodeHover.js           # Hover interaction effects
    └── nodeFloat.js           # Continuous floating motion
```

## Features

### 🎯 Core Functionality
- **Dynamic Data**: Skills fetched from Firestore `skills` collection
- **Physics-Based Layout**: Force-directed graph with natural node distribution
- **Central Hub**: "Kalash" node at origin (0,0,0) with gradient glow effect
- **Skill Nodes**: Size based on proficiency (3-6 range), color-coded by category
- **Connection Lines**: White glowing lines connecting all skills to central hub

### 🎨 Visual Effects
- **Gradient Central Node**: Cyan → Purple gradient texture with emissive glow
- **Category Colors**:
  - Frontend: Cyan (#00ffff)
  - Backend: Purple (#9b59b6)
  - Database: Green (#2ecc71)
  - Tools: Orange (#e67e22)
  - DevOps: Red (#e74c3c)
  - Design: Yellow (#f39c12)
- **Glow Effects**: Emissive materials with adjustable intensity
- **Background**: Dark gradient (desktop) or light gradient (light theme)

### 🎞️ Animations

#### 1. **Entrance Animation** (`networkEntrance.js`)
- Nodes scale from 0 → full radius
- Bounce effect (ease: `back.out(1.7)`)
- Staggered timing (0.08s per node)
- Links fade in from opacity 0 → 0.4
- Duration: 1.2s total

#### 2. **Hover Effects** (`nodeHover.js`)
- Node scales up 1.3x
- Emissive intensity: 0.5 → 1.2
- Connected links brighten: 0.4 → 0.8
- Cursor changes to pointer
- Duration: 0.3s with power2.out ease

#### 3. **Floating Motion** (`nodeFloat.js`)
- Continuous Y-axis drift (±0.3 units)
- Yoyo repeat: -1 (infinite)
- Slight variation per node (randomized offset)
- Duration: 2s with sine.inOut ease

#### 4. **Auto-Rotation**
- Slow camera rotation (0.0005 rad/frame)
- Creates cinematic orbiting effect
- Runs via requestAnimationFrame

#### 5. **Click Pulse** (optional)
- Quick scale pulse effect
- Scale: 1 → 1.5 → 1
- Elastic bounce on return

### 📱 Responsive Design

#### Desktop
- Full 3D navigation with mouse
- Scroll to zoom
- Click and drag nodes
- Hover tooltips with skill details
- Auto-rotation enabled

#### Mobile
- Touch-enabled dragging
- Pinch to zoom
- Tap for details
- Auto-rotation for hands-free exploration
- Optimized canvas size (max 800px height)

### 🎛️ Configuration

#### Graph Settings
```javascript
// Physics
d3AlphaDecay: 0.02         // Simulation cooling rate
d3VelocityDecay: 0.3       // Node movement damping
warmupTicks: 100           // Initial simulation iterations
cooldownTicks: 1000        // Post-movement stabilization

// Camera
cameraPosition: { x: 0, y: 0, z: 400 }  // Initial camera distance
```

#### Node Sizing
```javascript
// Central node
val: 10  // Radius in units

// Skill nodes
val: 3 + (proficiency / 100) * 3  // 3-6 range based on proficiency
```

## Data Structure

### Firestore Schema
```javascript
// Collection: skills
{
  name: string,           // "React", "Node.js", etc.
  category: string,       // "Frontend", "Backend", etc.
  proficiency: number,    // 0-100
  icon: string?,          // URL to icon (future use)
  description: string?    // Skill description
}
```

### Graph Data Transformation
```javascript
// Nodes
{
  id: string,              // Document ID or "Kalash"
  name: string,            // Display name
  val: number,             // Radius size
  color: string,           // Hex color based on category
  type: 'central' | 'skill'
}

// Links
{
  source: 'Kalash',         // Always from central node
  target: string,          // Skill node ID
  color: 'rgba(255, 255, 255, 0.4)',
  value: 1
}
```

## Usage

### Basic Integration
```jsx
import { TechStack } from '@/components/sections';

function App() {
  return (
    <main>
      <TechStack />
    </main>
  );
}
```

### Standalone Component
```jsx
import SkillNetwork3D from '@/components/SkillNetwork3D';

function CustomSection() {
  return (
    <div className="container">
      <h2>My Skills</h2>
      <SkillNetwork3D />
    </div>
  );
}
```

## Performance Optimization

### Implemented
- ✅ Lazy loading with `React.lazy()` and `Suspense`
- ✅ RequestAnimationFrame for smooth rotation
- ✅ GSAP cleanup on unmount
- ✅ Throttled resize handlers
- ✅ Conditional rendering (loading, error, empty states)
- ✅ Renderer antialiasing with alpha channel

### Best Practices
- Load on scroll (when section becomes visible)
- Disable auto-rotation on mobile for battery savings
- Use WebGL renderer (default in react-force-graph-3d)
- Reduce node count for low-end devices

## Accessibility

### Features
- ✅ Keyboard navigation (via default controls)
- ✅ Tooltips with skill information
- ✅ Semantic HTML structure
- ✅ ARIA labels on instructions
- ✅ Error fallback messages

### Future Enhancements
- [ ] Screen reader announcements for node selection
- [ ] Keyboard shortcuts (arrow keys to navigate nodes)
- [ ] High contrast mode support
- [ ] Reduced motion detection (disable auto-rotation)

## Theme Support

The component automatically adapts to light/dark themes via `useTheme()` hook:

```javascript
// Dark theme
background: 'linear-gradient(to bottom, #050910, #0e1424)'

// Light theme
background: 'linear-gradient(to bottom, #f0f4f8, #d9e2ec)'
```

Node colors remain consistent across themes for brand identity.

## Troubleshooting

### Issue: Nodes not appearing
**Solution**: Check Firestore data is populated. Run `npm run seed` to add sample skills.

### Issue: Animations not triggering
**Solution**: Ensure GSAP is registered and `graphRef.current` exists before calling animations.

### Issue: Performance lag on mobile
**Solution**: Reduce node count, disable auto-rotation, or show fallback 2D view on low-end devices.

### Issue: TypeScript errors
**Solution**: These are non-blocking warnings for `.jsx` files. Functionality is not affected.

## Dependencies

```json
{
  "react-force-graph-3d": "^1.x",
  "3d-force-graph": "^1.x",
  "three": "^0.157.0",
  "gsap": "^3.12.2",
  "firebase": "^10.5.0",
  "@tanstack/react-query": "^5.90.3"
}
```

## Future Enhancements

### Planned Features
- [ ] Click to show detailed skill modal
- [ ] Filter by category (toggle visibility)
- [ ] Search functionality (highlight matching nodes)
- [ ] Timeline mode (show skill acquisition over time)
- [ ] Export as static image/video
- [ ] VR mode for immersive exploration

### Animation Ideas
- [ ] Particle trails when dragging nodes
- [ ] Ripple effect on click
- [ ] Category-based orbital layers
- [ ] Pulsing connections on hover
- [ ] Constellation lines forming shapes

## Credits

- **3D Engine**: [react-force-graph-3d](https://github.com/vasturiano/react-force-graph-3d)
- **Animation**: [GSAP](https://greensock.com/gsap/)
- **3D Graphics**: [Three.js](https://threejs.org/)
- **Data**: Firebase Firestore

## License

Part of Kalash's Portfolio - All Rights Reserved

---

*Built with passion for interactive data visualization* ✨
