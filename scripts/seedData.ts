/**
 * Firestore Seed Data for Portfolio
 * 
 * Complete dataset for all portfolio sections
 * Customize this data with your actual information
 */

export const seedData = {
  // ============================================================================
  // ABOUT ME COLLECTION
  // ============================================================================
  aboutMe: [
    {
      id: 'main',
      name: 'Kalash Agnihotri',
      title: 'Full-Stack Developer & Creative Technologist',
      bio: "I'm a passionate developer who loves building beautiful, performant web experiences that blend cutting-edge technology with intuitive design. With expertise in React, TypeScript, and modern web frameworks, I create digital solutions that make a real impact.",
      tagline: 'Building experiences that blend logic with creativity',
      avatar: 'https://4kwallpapers.com/images/walls/thumbs_3t/18349.jpg', // Replace with your actual image URL
      email: 'Kalashagni66@gmail.com', // Replace with your email
      location: 'Chandigarh, India',
      yearsOfExperience: 2,
      
      // Personal interests
      interests: [
        'Web Performance Optimization',
        '3D Graphics & WebGL',
        'UI/UX Design',
        'Open Source Contribution',
        'Tech Blogging',
        'Mentoring Junior Devs'
      ],
      
      // Core values
      values: [
        {
          title: 'Clean Code',
          description: 'Writing maintainable, well-documented code that others can understand',
          icon: '🎯'
        },
        {
          title: 'User-Centric',
          description: 'Always putting the end-user experience first in every decision',
          icon: '👥'
        },
        {
          title: 'Continuous Learning',
          description: 'Staying updated with latest technologies and best practices',
          icon: '📚'
        },
        {
          title: 'Collaboration',
          description: 'Believing that great products are built by great teams',
          icon: '🤝'
        }
      ],
      
      // Fun facts
      funFacts: [
        'Built my first website at age 12 using Notepad',
        'Can debug code faster after a cup of coffee ☕',
        'Once optimized a web app from 8s to 1.2s load time',
        'Firm believer that dark mode is superior 🌙'
      ],
      
      // Social links
      socialLinks: {
        github: 'https://github.com/yourusername',
        linkedin: 'https://linkedin.com/in/yourusername',
        twitter: 'https://twitter.com/yourusername',
        portfolio: 'https://yourwebsite.com',
        email: 'mailto:Kalash@example.com'
      },
      
      // Resume/CV
      resumeUrl: 'https://drive.google.com/file/d/your-resume-id/view',
      
      // Metadata
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ],

  // ============================================================================
  // SKILLS COLLECTION
  // ============================================================================
  skills: [
    // Frontend Skills
    {
      name: 'React',
      category: 'frontend',
      proficiency: 95,
      yearsOfExperience: 4,
      icon: '⚛️',
      description: 'Expert in React 18+, hooks, context, performance optimization, and advanced patterns',
      featured: true,
      projects: ['E-commerce Platform', 'Analytics Dashboard', 'Portfolio Website']
    },
    {
      name: 'TypeScript',
      category: 'frontend',
      proficiency: 90,
      yearsOfExperience: 3,
      icon: '📘',
      description: 'Strong typing, generics, advanced types, and type-safe React development',
      featured: true,
      projects: ['Enterprise SaaS', 'Component Library']
    },
    {
      name: 'Next.js',
      category: 'frontend',
      proficiency: 88,
      yearsOfExperience: 2,
      icon: '▲',
      description: 'SSR, SSG, API routes, App Router, and performance optimization',
      featured: true,
      projects: ['Marketing Site', 'Blog Platform']
    },
    {
      name: 'TailwindCSS',
      category: 'frontend',
      proficiency: 92,
      yearsOfExperience: 3,
      icon: '🎨',
      description: 'Utility-first CSS, custom themes, responsive design, and design systems',
      featured: true
    },
    {
      name: 'GSAP',
      category: 'frontend',
      proficiency: 85,
      yearsOfExperience: 2,
      icon: '✨',
      description: 'Advanced animations, ScrollTrigger, timelines, and performance optimization',
      featured: false
    },
    {
      name: 'Three.js',
      category: 'frontend',
      proficiency: 75,
      yearsOfExperience: 1.5,
      icon: '🎮',
      description: '3D graphics, WebGL, React Three Fiber, and interactive experiences',
      featured: false
    },

    // Backend Skills
    {
      name: 'Node.js',
      category: 'backend',
      proficiency: 87,
      yearsOfExperience: 4,
      icon: '🟢',
      description: 'Express, REST APIs, authentication, middleware, and microservices',
      featured: true
    },
    {
      name: 'Firebase',
      category: 'backend',
      proficiency: 82,
      yearsOfExperience: 3,
      icon: '🔥',
      description: 'Firestore, Authentication, Cloud Functions, Storage, and Hosting',
      featured: false
    },
    {
      name: 'PostgreSQL',
      category: 'backend',
      proficiency: 80,
      yearsOfExperience: 2,
      icon: '🐘',
      description: 'Database design, complex queries, optimization, and Prisma ORM',
      featured: false
    },
    {
      name: 'MongoDB',
      category: 'backend',
      proficiency: 78,
      yearsOfExperience: 2,
      icon: '🍃',
      description: 'Document databases, aggregation pipelines, and Mongoose',
      featured: false
    },

    // Tools & DevOps
    {
      name: 'Git',
      category: 'tools',
      proficiency: 90,
      yearsOfExperience: 5,
      icon: '🌿',
      description: 'Version control, branching strategies, code review, and Git workflows',
      featured: false
    },
    {
      name: 'Docker',
      category: 'tools',
      proficiency: 75,
      yearsOfExperience: 2,
      icon: '🐳',
      description: 'Containerization, Docker Compose, and deployment workflows',
      featured: false
    },
    {
      name: 'Vercel',
      category: 'tools',
      proficiency: 85,
      yearsOfExperience: 2,
      icon: '▲',
      description: 'Deployment, serverless functions, and edge computing',
      featured: false
    },
    {
      name: 'Figma',
      category: 'design',
      proficiency: 80,
      yearsOfExperience: 3,
      icon: '🎨',
      description: 'UI/UX design, prototyping, design systems, and developer handoff',
      featured: false
    }
  ],

  // ============================================================================
  // PROJECTS COLLECTION
  // ============================================================================
  projects: [
    {
      title: 'E-Commerce Platform',
      description: 'A full-stack e-commerce platform with real-time inventory, payment processing, and advanced product filtering. Built with Next.js, TypeScript, and Stripe integration.',
      longDescription: 'Developed a comprehensive e-commerce solution featuring real-time inventory management, secure payment processing via Stripe, and an advanced product filtering system. Implemented server-side rendering for SEO optimization and achieved 95+ Lighthouse scores across all metrics.',
      technologies: ['Next.js', 'TypeScript', 'TailwindCSS', 'Stripe', 'PostgreSQL', 'Prisma'],
      imageUrl: 'https://via.placeholder.com/800x600', // Replace with actual image
      thumbnailUrl: 'https://via.placeholder.com/400x300',
      featured: true,
      githubUrl: 'https://github.com/yourusername/ecommerce-platform',
      liveUrl: 'https://ecommerce-demo.vercel.app',
      category: 'Web Application',
      status: 'completed',
      
      features: [
        'Real-time inventory management',
        'Stripe payment integration',
        'Advanced product filtering',
        'Admin dashboard',
        'Email notifications',
        'Mobile-responsive design'
      ],
      
      highlights: [
        'Reduced page load time by 60%',
        'Handled 10k+ concurrent users',
        '99.9% uptime over 6 months'
      ],
      
      metrics: {
        lighthouse: 95,
        users: '10k+',
        uptime: '99.9%'
      },
      
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-06-30'),
      role: 'Full-Stack Developer',
      teamSize: 3
    },
    {
      title: 'Analytics Dashboard',
      description: 'Real-time analytics dashboard with interactive charts, data visualization, and customizable widgets. Features live updates and export capabilities.',
      longDescription: 'Created a powerful analytics dashboard for data visualization and business intelligence. Implemented WebSocket connections for real-time data updates, custom chart components, and a flexible widget system.',
      technologies: ['React', 'TypeScript', 'D3.js', 'Firebase', 'TailwindCSS', 'Recharts'],
      imageUrl: 'https://via.placeholder.com/800x600',
      thumbnailUrl: 'https://via.placeholder.com/400x300',
      featured: true,
      githubUrl: 'https://github.com/yourusername/analytics-dashboard',
      liveUrl: 'https://analytics-demo.vercel.app',
      category: 'Dashboard',
      status: 'completed',
      
      features: [
        'Real-time data updates via WebSocket',
        'Interactive charts and graphs',
        'Customizable widget layout',
        'Data export (CSV, PDF)',
        'Dark mode support',
        'Responsive design'
      ],
      
      highlights: [
        'Processes 1M+ data points daily',
        'Sub-second chart rendering',
        'Used by 500+ businesses'
      ],
      
      startDate: new Date('2023-08-01'),
      endDate: new Date('2024-01-15'),
      role: 'Lead Frontend Developer'
    },
    {
      title: 'Social Media App',
      description: 'Modern social networking platform with real-time messaging, post interactions, and user profiles. Built with React Native for cross-platform support.',
      longDescription: 'Developed a cross-platform social media application using React Native. Features include real-time messaging, post creation with image upload, likes and comments system, and user authentication.',
      technologies: ['React Native', 'Firebase', 'Redux', 'Node.js', 'Express', 'MongoDB'],
      imageUrl: 'https://via.placeholder.com/800x600',
      thumbnailUrl: 'https://via.placeholder.com/400x300',
      featured: true,
      githubUrl: 'https://github.com/yourusername/social-app',
      liveUrl: null, // Mobile app, no live URL
      category: 'Mobile App',
      status: 'completed',
      
      features: [
        'Real-time messaging',
        'Post creation and interactions',
        'User profiles and following system',
        'Image upload and optimization',
        'Push notifications',
        'iOS and Android support'
      ],
      
      highlights: [
        '5k+ active users',
        '4.5★ App Store rating',
        'Featured in "Top New Apps"'
      ],
      
      startDate: new Date('2023-03-01'),
      endDate: new Date('2023-12-31'),
      role: 'Mobile Developer'
    },
    {
      title: 'Portfolio Website',
      description: 'Modern, animated portfolio website with 3D graphics, smooth scroll animations, and dynamic content management via Firestore.',
      longDescription: 'This very website! A showcase of modern web development techniques featuring GSAP animations, Three.js 3D graphics, and a modular animation hook system. Built with performance and accessibility in mind.',
      technologies: ['React', 'TypeScript', 'GSAP', 'Three.js', 'Firebase', 'TailwindCSS', 'Vite'],
      imageUrl: 'https://via.placeholder.com/800x600',
      thumbnailUrl: 'https://via.placeholder.com/400x300',
      featured: false,
      githubUrl: 'https://github.com/yourusername/portfolio',
      liveUrl: 'https://yourwebsite.com',
      category: 'Portfolio',
      status: 'ongoing',
      
      features: [
        'Advanced GSAP animations',
        '3D graphics with Three.js',
        'Modular animation hook system',
        'Dynamic content from Firestore',
        'Theme switching (light/dark)',
        'Fully responsive'
      ],
      
      highlights: [
        '100 Lighthouse performance score',
        'Fully accessible (WCAG 2.1)',
        'Sub-second load times'
      ],
      
      startDate: new Date('2024-10-01'),
      endDate: null
    }
  ],

  // ============================================================================
  // EXPERIENCE COLLECTION
  // ============================================================================
  experience: [
    {
      company: 'Tech Innovations Inc.',
      role: 'Senior Frontend Developer',
      type: 'Full-time',
      startDate: new Date('2022-06-01'),
      endDate: null, // Current position
      current: true,
      location: 'San Francisco, CA (Remote)',
      companyUrl: 'https://techinnovations.com',
      companyLogo: 'https://via.placeholder.com/100x100',
      
      description: [
        'Lead a team of 5 frontend developers building a modern SaaS platform serving 50k+ users',
        'Architected and implemented a component library used across 10+ products, reducing development time by 40%',
        'Optimized application performance resulting in 60% faster load times and improved Core Web Vitals',
        'Mentored junior developers and conducted code reviews to maintain high code quality standards'
      ],
      
      achievements: [
        'Reduced application bundle size by 45% through code splitting and lazy loading',
        'Implemented comprehensive testing strategy achieving 85% code coverage',
        'Led migration from JavaScript to TypeScript across entire codebase'
      ],
      
      technologies: ['React', 'TypeScript', 'Next.js', 'TailwindCSS', 'GraphQL', 'Jest', 'Cypress'],
      
      highlights: {
        teamSize: 5,
        projects: 3,
        impact: 'Improved performance by 60%'
      }
    },
    {
      company: 'Digital Solutions Co.',
      role: 'Frontend Developer',
      type: 'Full-time',
      startDate: new Date('2020-03-01'),
      endDate: new Date('2022-05-31'),
      current: false,
      location: 'Austin, TX',
      companyUrl: 'https://digitalsolutions.com',
      
      description: [
        'Developed responsive web applications using React and modern JavaScript frameworks',
        'Collaborated with designers and backend developers to deliver pixel-perfect implementations',
        'Implemented RESTful API integrations and state management solutions',
        'Participated in agile development process with bi-weekly sprints'
      ],
      
      achievements: [
        'Built a customer dashboard that increased user engagement by 35%',
        'Reduced bug reports by 50% through comprehensive unit testing',
        'Contributed to open-source projects and internal tooling'
      ],
      
      technologies: ['React', 'JavaScript', 'Redux', 'SASS', 'REST APIs', 'Git', 'Webpack']
    },
    {
      company: 'Startup Ventures',
      role: 'Junior Web Developer',
      type: 'Full-time',
      startDate: new Date('2018-09-01'),
      endDate: new Date('2020-02-28'),
      current: false,
      location: 'Remote',
      
      description: [
        'Developed and maintained client websites using HTML, CSS, JavaScript, and React',
        'Worked closely with senior developers to learn best practices and coding standards',
        'Assisted in migrating legacy jQuery codebase to modern React applications',
        'Participated in daily standups and sprint planning meetings'
      ],
      
      achievements: [
        'Successfully delivered 15+ client projects on time and within budget',
        'Improved website accessibility scores from 60% to 95%',
        'Created reusable component library for client projects'
      ],
      
      technologies: ['HTML', 'CSS', 'JavaScript', 'React', 'jQuery', 'Bootstrap', 'Git']
    },
    {
      company: 'Freelance',
      role: 'Web Developer',
      type: 'Freelance',
      startDate: new Date('2017-01-01'),
      endDate: new Date('2018-08-31'),
      current: false,
      location: 'Remote',
      
      description: [
        'Built custom websites for small businesses and startups',
        'Managed entire project lifecycle from requirements gathering to deployment',
        'Provided ongoing maintenance and support for client websites',
        'Handled client communications and project management'
      ],
      
      achievements: [
        'Completed 20+ freelance projects with 5-star client ratings',
        'Generated $50k+ in freelance revenue',
        'Built long-term relationships with repeat clients'
      ],
      
      technologies: ['WordPress', 'HTML', 'CSS', 'JavaScript', 'PHP', 'Photoshop']
    }
  ],

  // ============================================================================
  // CONTACT COLLECTION
  // ============================================================================
  contact: [
    {
      id: 'main',
      email: 'Kalash@example.com',
      phone: '+1 (555) 123-4567',
      location: 'San Francisco, CA',
      availability: 'Open to opportunities',
      preferredContact: 'email',
      
      // Social media
      social: {
        github: 'https://github.com/yourusername',
        linkedin: 'https://linkedin.com/in/yourusername',
        twitter: 'https://twitter.com/yourusername',
        codepen: 'https://codepen.io/yourusername',
        stackoverflow: 'https://stackoverflow.com/users/yourid'
      },
      
      // Response time
      responseTime: '24-48 hours',
      timezone: 'PST (UTC-8)',
      
      // Contact preferences
      openToWork: true,
      openToFreelance: true,
      openToCollaboration: true,
      
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ]
};

export default seedData;
