export type DestinationId =
  | 'university'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'achievements'
  | 'home';

export type CameraMode = 'third-person' | 'first-person';
export type QualitySetting = 'high' | 'low';

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  features: string[];
  accentColor: string;
}

export interface SkillGroup {
  category: string;
  skills: string[];
}

export interface DestinationMeta {
  id: DestinationId;
  name: string;
  subtitle: string;
  position: [number, number, number];
  accentColor: string;
}

export interface ResumeConfig {
  /** Set to the public asset path (e.g. '/Simran_Tupe_Resume.pdf') once the PDF file is added. */
  filePath: string | null;
  downloadFileName: string;
  label: string;
}

export interface EducationData {
  undergraduate: {
    degree: string;
    institution: string;
    duration: string;
    cgpa: string;
  };
  higherSecondary: {
    title: string;
    institution: string;
    stream: string;
    percentage: string;
  };
  secondary: {
    title: string;
    institution: string;
    percentage: string;
  };
}

export interface PortfolioContent {
  profile: {
    name: string;
    title: string;
    bio: string;
    careerInterests: string[];
    email: string;
    github: string;
    linkedin: string;
    resume: ResumeConfig;
  };
  education: EducationData;
  experience: {
    role: string;
    company: string;
    duration: string;
  }[];
  achievements: string[];
  certifications: string[];
  skillGroups: SkillGroup[];
  projects: ProjectItem[];
}
