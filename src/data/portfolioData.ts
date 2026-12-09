import type { DestinationMeta, PortfolioContent } from '../types/portfolio';

export const PORTFOLIO_DATA: PortfolioContent = {
  profile: {
    name: 'Simran Tupe',
    title: 'AI and Data Science Engineer',
    bio: 'B.Tech student specializing in Artificial Intelligence and Data Science at K.K. Wagh Institute of Engineering Education and Research, Nashik (2024–2028), passionate about building intelligent systems, data-driven solutions, and full-stack web applications.',
    careerInterests: [
      'Artificial Intelligence',
      'Machine Learning',
      'Data Science',
      'Data Analytics',
      'Software Development',
      'Full Stack Development',
    ],
    email: 'simran.manisha27@gmail.com',
    github: 'https://github.com/simraann27',
    linkedin: 'https://linkedin.com/',
    resume: {
      filePath: null,
      downloadFileName: 'Simran_Tupe_Resume.pdf',
      label: 'Download Resume',
    },
  },
  education: {
    undergraduate: {
      degree: 'B.Tech in Artificial Intelligence and Data Science',
      institution: 'K.K. Wagh Institute of Engineering Education and Research, Nashik',
      duration: '2024–2028',
      cgpa: '8.36',
    },
    higherSecondary: {
      title: 'Higher Secondary Education (XII)',
      institution: 'Shatabdi Science College, Sinnar',
      stream: 'Science',
      percentage: '85%',
    },
    secondary: {
      title: 'Secondary Education (X)',
      institution: 'K.N Kela High School, Nashik',
      percentage: '94%',
    },
  },
  experience: [
    {
      role: 'Web Development Intern',
      company: 'Elevence Skills',
      duration: 'August 2026 – September 2026',
    },
  ],
  achievements: [
    'ISRO Hackathon 2025',
    'Odoo Hackathon 2025 – Finalist',
    'CSI Editorial Team',
  ],
  certifications: [
    'IBM SkillsBuild – Getting Started with Generative AI',
    'Tata Data Analytics Virtual Experience – Forage',
    'Deloitte Data Analytics Job Simulation',
    'NxtWave CCBP 4.0 – Full Stack Development',
  ],
  skillGroups: [
    {
      category: 'Programming',
      skills: ['Python', 'C++', 'JavaScript', 'SQL'],
    },
    {
      category: 'AI / Machine Learning',
      skills: ['Machine Learning Fundamentals', 'OpenCV'],
    },
    {
      category: 'Data Science',
      skills: ['NumPy', 'Pandas', 'Data Analysis', 'Data Visualization'],
    },
    {
      category: 'Web Development',
      skills: ['HTML', 'CSS', 'React', 'MERN Stack', 'Django'],
    },
    {
      category: 'Databases',
      skills: ['SQL', 'MySQL'],
    },
    {
      category: 'Tools',
      skills: ['Git and GitHub'],
    },
  ],
  projects: [
    {
      id: 'voltverse',
      title: 'VoltVerse',
      description: 'EV Charging Station Locator and Reservation System.',
      techStack: ['React', 'MERN Stack', 'HTML', 'CSS', 'JavaScript'],
      features: [
        'Locate nearby EV charging stations',
        'Reserve charging slots in advance',
        'Clean user interface for EV drivers',
      ],
      accentColor: '#10b981',
    },
    {
      id: 'fleet-management',
      title: 'Fleet Management System',
      description: 'Web-based system to organize and monitor fleet vehicles and operations.',
      techStack: ['Web Development', 'SQL', 'MySQL', 'JavaScript'],
      features: [
        'Vehicle tracking and status overview',
        'Structured operational data storage',
        'Streamlined fleet scheduling workflow',
      ],
      accentColor: '#3b82f6',
    },
    {
      id: 'bookmyshow-clone',
      title: 'BookMyShow Clone',
      description: 'Django-based Movie Ticket Booking Platform.',
      techStack: ['Django', 'Python', 'HTML', 'CSS', 'SQL'],
      features: [
        'Browse movies and show timings',
        'Interactive seat and ticket booking flow',
        'Server-rendered Django backend architecture',
      ],
      accentColor: '#f43f5e',
    },
    {
      id: 'facial-expression',
      title: 'Facial Expression Detection',
      description: 'Real-time facial expression recognition built with Python and OpenCV.',
      techStack: ['Python', 'OpenCV', 'NumPy', 'Machine Learning Fundamentals'],
      features: [
        'Face detection from video/image frames',
        'Expression classification pipeline',
        'Lightweight computer vision processing',
      ],
      accentColor: '#a855f7',
    },
  ],
};

export const DESTINATIONS: DestinationMeta[] = [
  {
    id: 'university',
    name: 'University',
    subtitle: 'Education & Academic Journey',
    position: [0, 3, -24],
    accentColor: '#f59e0b',
  },
  {
    id: 'skills',
    name: 'Skills Library',
    subtitle: 'Technical Stack & Expertise',
    position: [22, 3, -13],
    accentColor: '#06b6d4',
  },
  {
    id: 'projects',
    name: 'Technology Lab',
    subtitle: 'Featured Engineering Projects',
    position: [23, 3, 14],
    accentColor: '#8b5cf6',
  },
  {
    id: 'home',
    name: 'My Home',
    subtitle: 'About Me, Contact & Resume',
    position: [0, 3, 24],
    accentColor: '#10b981',
  },
  {
    id: 'achievements',
    name: 'Achievement Hall',
    subtitle: 'Hackathons & Certifications',
    position: [-22, 3, 13],
    accentColor: '#eab308',
  },
  {
    id: 'experience',
    name: 'Experience Office',
    subtitle: 'Industry & Internship Work',
    position: [-22, 3, -13],
    accentColor: '#ec4899',
  },
];
