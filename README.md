# Krish's Portfolio - Base Structure

A modern, dynamic portfolio website built with React, Firebase, and TailwindCSS featuring advanced animations and dual theming.

## 🚀 Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: TailwindCSS with custom cyberpunk theme
- **Database**: Firebase Firestore (dynamic content)
- **Animations**: GSAP + ScrollTrigger + Three.js
- **Theme**: Dual mode (Light/Dark) with neon accents

## 🎨 Design Features

- **Cyberpunk Theme**: Neon cyan (#00ffff) + Electric purple (#9b59b6)
- **Responsive Design**: Mobile-first, fully responsive
- **Theme Toggle**: Persistent light/dark mode switching
- **Dynamic Content**: All content fetched from Firestore
- **Performance Optimized**: Lazy loading, intersection observers

## 📁 Project Structure

```
src/
├── components/         # Reusable UI components
│   ├── Button.jsx     # Theme-aware button with variants
│   ├── Card.jsx       # Flexible card component  
│   ├── Loader.jsx     # Animated loading states
│   ├── Layout.jsx     # Main layout wrapper
│   └── ThemeToggle.jsx # Theme switching component
├── context/           # React context providers
│   └── ThemeContext.jsx # Theme state management
├── firebase/          # Firebase configuration
│   ├── config.js      # Firebase initialization
│   └── services.js    # Firestore utility functions
├── hooks/             # Custom React hooks
│   └── useFetchCollection.js # Firebase data fetching
├── sections/          # Page sections (Hero, About, etc.)
├── utils/             # Utility functions and constants
├── assets/            # Static assets
└── App.jsx            # Main application component
```

## 🔥 Firebase Setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable Firestore Database
3. Copy your config to `.env` file:

```bash
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

## 📊 Firestore Collections

Create these collections in your Firestore database:

- **aboutMe**: Personal information and bio
- **skills**: Technical skills and proficiencies  
- **experience**: Work experience and education
- **projects**: Portfolio projects with details
- **contact**: Contact information and social links

## 🛠️ Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production  
npm run build

# Preview production build
npm run preview
```

## 🎯 Key Features Implemented

### ✅ Base Structure Complete
- [x] React + Vite setup with hot reload
- [x] TailwindCSS configuration with custom theme
- [x] Firebase integration with environment variables
- [x] Theme context with persistent light/dark mode
- [x] Modular component architecture
- [x] Responsive design system
- [x] Loading states and error handling
- [x] Utility functions and constants

### ✅ Hero Section Complete
- [x] **TypewriterText**: Animated text with neon glow effects on key words
- [x] **FloatingShapes**: 3D geometric shapes with React Three Fiber
- [x] **CTAButtons**: Smooth scroll targeting with hover animations
- [x] **Dynamic Content**: Firestore integration with fallback content
- [x] **GSAP Animations**: Mount effects and ScrollTrigger parallax
- [x] **Responsive Design**: Mobile-first layout with fluid typography
- [x] **Performance Optimized**: Lazy loading and reduced motion support

### 🔄 Development Patterns
- **Props-driven components**: No hardcoded content
- **Theme awareness**: All components adapt to light/dark modes
- **Error boundaries**: Graceful error handling throughout
- **Performance first**: Lazy loading and optimized animations
- **Accessibility**: Focus management and ARIA attributes

## 🎨 Component Usage Examples

### Button Component
```jsx
<Button variant="primary" size="lg" text="Get Started" />
<Button variant="outline" text="Learn More" />
```

### Card Component  
```jsx
<Card 
  title="Project Title"
  description="Project description"
  techStack={['React', 'Firebase']}
  featured={true}
/>
```

### Hero Components
```jsx
// TypewriterText with neon glow
<TypewriterText 
  text="Hi, I'm Krish — I build experiences that blend logic with creativity."
  glowWords={['Krish', 'experiences', 'logic', 'creativity']}
  speed={80}
/>

// 3D Floating Shapes
<FloatingShapes showParticles={true} />

// CTA Buttons with scroll targeting
<CTAButtons buttons={[
  { text: 'See My Work', scrollTarget: 'projects', variant: 'primary' },
  { text: 'Contact Me', scrollTarget: 'contact', variant: 'outline' }
]} />
```

### Data Fetching
```jsx
const { data, loading, error } = useFetchCollection('projects');
```

## 🚀 Deployment to Vercel

### Environment Variables Setup
In your Vercel dashboard, add these environment variables:

```bash
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

### Build Commands
```bash
# Build command
npm run build

# Output directory
dist
```

## 🚀 Next Steps

1. **Add more sections** (About, Skills, Projects, Experience, Contact)
2. **Populate Firestore** with sample content for dynamic data
3. **Enhance animations** with more GSAP ScrollTrigger effects
4. **Add more 3D elements** and particle systems
5. **Optimize performance** with code splitting and image optimization

## 📝 Development Guidelines

- **All content must be dynamic** - fetch from Firestore
- **Components must be isolated** - changing one shouldn't break others
- **Follow theme system** - use CSS custom properties
- **Maintain responsiveness** - test on all breakpoints
- **Comment thoroughly** - explain animations and data flow

Built with 💜 following the cyberpunk aesthetic and modern web practices.