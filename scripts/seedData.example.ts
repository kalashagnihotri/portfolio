/**
 * Firestore Seed Data Example for Portfolio
 * 
 * This is an EXAMPLE file showing the structure for seeding your portfolio data.
 * 
 * TO USE:
 * 1. Copy this file to `seedData.ts` (without the .example)
 * 2. Replace all placeholder data with your actual information
 * 3. The real `seedData.ts` is gitignored to protect your personal data
 */

export const seedData = {
  // ============================================================================
  // ABOUT ME COLLECTION
  // ============================================================================
  aboutMe: [
    {
      id: 'main',
      name: 'Your Name',
      title: 'Your Professional Title',
      bio: "Your professional bio goes here. Describe what you do, what you're passionate about, and what makes you unique as a developer.",
      tagline: 'Your catchy tagline',
      avatar: 'https://example.com/your-avatar.jpg', // Replace with your actual image URL
      email: 'your.email@example.com',
      location: 'Your City, Country',
      yearsOfExperience: 0, // Your years of experience
      
      // Personal interests
      interests: [
        'Interest 1',
        'Interest 2',
        'Interest 3',
        'Interest 4',
        'Interest 5',
        'Interest 6'
      ],
      
      // Core values
      values: [
        {
          title: 'Value 1',
          description: 'Description of your first core value',
          icon: '🎯'
        },
        {
          title: 'Value 2',
          description: 'Description of your second core value',
          icon: '👥'
        },
        {
          title: 'Value 3',
          description: 'Description of your third core value',
          icon: '📚'
        },
        {
          title: 'Value 4',
          description: 'Description of your fourth core value',
          icon: '🤝'
        }
      ],
      
      // Fun facts
      funFacts: [
        'Fun fact about yourself',
        'Another interesting fact',
        'A third fun fact',
        'One more fun fact'
      ],
      
      // Social links
      socialLinks: {
        github: 'https://github.com/yourusername',
        linkedin: 'https://linkedin.com/in/yourusername',
        twitter: 'https://twitter.com/yourusername',
        portfolio: 'https://yourwebsite.com',
        email: 'mailto:your.email@example.com'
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
      proficiency: 90, // 0-100
      yearsOfExperience: 3,
      icon: '⚛️',
      description: 'Description of your React expertise',
      featured: true,
      projects: ['Project 1', 'Project 2', 'Project 3']
    },
    {
      name: 'TypeScript',
      category: 'frontend',
      proficiency: 85,
      yearsOfExperience: 2,
      icon: '📘',
      description: 'Description of your TypeScript expertise',
      featured: true,
      projects: ['Project 1', 'Project 2']
    },
    {
      name: 'Next.js',
      category: 'frontend',
      proficiency: 88,
      yearsOfExperience: 2,
      icon: '▲',
      description: 'Description of your Next.js expertise',
      featured: true,
      projects: ['Project 1']
    },
    
    // Backend Skills
    {
      name: 'Node.js',
      category: 'backend',
      proficiency: 85,
      yearsOfExperience: 3,
      icon: '🟢',
      description: 'Description of your Node.js expertise',
      featured: true,
      projects: ['API Project 1', 'Backend Service']
    },
    {
      name: 'PostgreSQL',
      category: 'backend',
      proficiency: 75,
      yearsOfExperience: 2,
      icon: '🐘',
      description: 'Description of your database expertise',
      featured: false
    },
    
    // Add more skills as needed...
    // Categories: 'frontend', 'backend', 'database', 'tools', 'design'
  ],

  // ============================================================================
  // PROJECTS COLLECTION
  // ============================================================================
  projects: [
    {
      title: 'Project Name 1',
      description: 'Short description of your project (2-3 sentences)',
      longDescription: 'Detailed description of your project including challenges, solutions, and outcomes.',
      technologies: ['Tech 1', 'Tech 2', 'Tech 3', 'Tech 4'],
      imageUrl: 'https://via.placeholder.com/800x600', // Replace with actual image
      thumbnailUrl: 'https://via.placeholder.com/400x300',
      featured: true,
      githubUrl: 'https://github.com/yourusername/project-repo',
      liveUrl: 'https://your-project-demo.com',
      category: 'Web Application', // 'Web Application', 'Mobile App', 'API/Backend', 'Desktop App', 'Tool/Utility', etc.
      status: 'completed', // 'completed', 'in-progress', 'planning'
      
      features: [
        'Feature 1',
        'Feature 2',
        'Feature 3',
        'Feature 4'
      ],
      
      highlights: [
        'Achievement 1',
        'Achievement 2',
        'Achievement 3'
      ],
      
      metrics: {
        users: 1000,
        performance: '95 Lighthouse Score',
        uptime: '99.9%'
      },
      
      tags: ['tag1', 'tag2', 'tag3'],
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-06-01'),
      teamSize: 1, // Solo or team size
      role: 'Full-Stack Developer',
      
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      title: 'Project Name 2',
      description: 'Another project description',
      longDescription: 'Detailed description...',
      technologies: ['Tech 1', 'Tech 2', 'Tech 3'],
      imageUrl: 'https://via.placeholder.com/800x600',
      thumbnailUrl: 'https://via.placeholder.com/400x300',
      featured: false,
      githubUrl: 'https://github.com/yourusername/project-2',
      liveUrl: 'https://project-2-demo.com',
      category: 'Mobile App',
      status: 'in-progress',
      
      features: ['Feature 1', 'Feature 2'],
      highlights: ['Achievement 1'],
      metrics: {},
      tags: ['mobile', 'react-native'],
      startDate: new Date('2024-03-01'),
      endDate: null, // null for ongoing projects
      teamSize: 2,
      role: 'Frontend Developer',
      
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    // Add more projects...
  ],

  // ============================================================================
  // EXPERIENCE COLLECTION
  // ============================================================================
  experience: [
    {
      company: 'Company Name',
      role: 'Your Job Title',
      location: 'City, Country (or Remote)',
      type: 'full-time', // 'full-time', 'part-time', 'contract', 'freelance', 'internship'
      startDate: new Date('2022-01-01'),
      endDate: new Date('2024-12-31'), // null for current position
      current: false, // true if you're currently working here
      
      description: [
        'Key responsibility or achievement 1',
        'Key responsibility or achievement 2',
        'Key responsibility or achievement 3',
        'Key responsibility or achievement 4'
      ],
      
      technologies: ['Tech 1', 'Tech 2', 'Tech 3', 'Tech 4'],
      
      achievements: [
        'Major achievement 1',
        'Major achievement 2',
        'Major achievement 3'
      ],
      
      companyLogo: 'https://via.placeholder.com/100x100',
      companyUrl: 'https://company-website.com',
      
      highlights: {
        impact: 'Improved system performance by 40%',
        teamSize: 5,
        projectsLed: 3
      },
      
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      company: 'Previous Company',
      role: 'Previous Job Title',
      location: 'City, Country',
      type: 'full-time',
      startDate: new Date('2020-06-01'),
      endDate: new Date('2021-12-31'),
      current: false,
      
      description: [
        'Responsibility 1',
        'Responsibility 2',
        'Responsibility 3'
      ],
      
      technologies: ['Tech 1', 'Tech 2', 'Tech 3'],
      achievements: ['Achievement 1', 'Achievement 2'],
      companyLogo: 'https://via.placeholder.com/100x100',
      companyUrl: 'https://previous-company.com',
      
      highlights: {
        impact: 'Built feature used by 10k users',
        teamSize: 3,
        projectsLed: 1
      },
      
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    // Add more experience entries...
  ],

  // ============================================================================
  // CONTACT COLLECTION
  // ============================================================================
  contact: [
    {
      id: 'main',
      email: 'your.email@example.com',
      phone: '+1 (123) 456-7890', // Optional
      
      availability: true, // Are you available for work?
      responseTime: '24-48 hours',
      timezone: 'America/New_York', // Your timezone
      
      preferredContactMethod: 'email', // 'email', 'linkedin', 'phone'
      
      socialLinks: {
        github: 'https://github.com/yourusername',
        linkedin: 'https://linkedin.com/in/yourusername',
        twitter: 'https://twitter.com/yourusername',
        portfolio: 'https://yourwebsite.com'
      },
      
      workingHours: {
        start: '9:00 AM',
        end: '6:00 PM',
        timezone: 'EST'
      },
      
      message: 'Feel free to reach out for collaborations, questions, or just to say hi!',
      
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ]
};

/**
 * USAGE INSTRUCTIONS:
 * 
 * 1. Copy this file to `seedData.ts` (remove .example from filename)
 * 2. Replace ALL placeholder data with your actual information
 * 3. Add your real project images, company logos, etc.
 * 4. Update social links with your actual profiles
 * 5. Run the seed script: npm run seed (or your configured script)
 * 6. Never commit the real seedData.ts file (it's in .gitignore)
 * 
 * TIPS:
 * - Use real dates for experience and projects
 * - Keep proficiency scores realistic (0-100)
 * - Add relevant technologies you actually use
 * - Include real metrics and achievements
 * - Use high-quality images for projects
 * - Keep descriptions clear and concise
 */
