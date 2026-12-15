export type CandidateStatus = 'New' | 'Reviewed' | 'Shortlisted' | 'Archived';

export type SourceFileType = 'PDF' | 'DOCX' | 'DOC' | 'TXT' | 'PASTE';

export interface SkillCategories {
  languages: string[];
  frameworks: string[];
  databasesAndCloud: string[];
  toolsAndPractices: string[];
  domainAndSoft: string[];
}

export interface EducationEntry {
  degree: string;
  field: string;
  institution: string;
  graduationYear: string;
  gpaOrHonors: string;
}

export interface ExperienceEntry {
  title: string;
  company: string;
  duration: string;
  location: string;
  highlights: string[];
}

export interface CandidateRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedinUrl: string;
  portfolioUrl: string;
  currentTitle: string;
  primaryDomain: string;
  yearsOfExperience: number;
  highestEducation: string;
  summary: string;
  skills: string[];
  categorizedSkills: SkillCategories;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  certifications: string[];
  sourceFileName: string;
  sourceFileType: SourceFileType;
  fileSizeBytes: number;
  rawText: string;
  status: CandidateStatus;
  notes: string;
  parsedAt: string;
  updatedAt: string;
}

export interface FacetItem {
  value: string;
  count: number;
}

export interface CandidateFacets {
  totalCount: number;
  domains: FacetItem[];
  educationLevels: FacetItem[];
  topSkills: FacetItem[];
  statusCounts: Record<CandidateStatus, number>;
}

export interface CandidateQueryResponse {
  candidates: CandidateRecord[];
  total: number;
  facets: CandidateFacets;
}

export interface ParseResumeBatchResponse {
  parsed: CandidateRecord[];
  errors: Array<{
    fileName: string;
    message: string;
  }>;
}
