import fs from 'fs';
import path from 'path';
import type {
  CandidateFacets,
  CandidateQueryResponse,
  CandidateRecord,
  CandidateStatus,
} from '../src/types/candidate.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'candidates.json');

const SEED_CANDIDATES: CandidateRecord[] = [
  {
    id: 'cand-elena-rostova',
    fullName: 'Elena Rostova',
    email: 'elena.rostova@proton.me',
    phone: '+1 (415) 890-4312',
    location: 'San Francisco, CA',
    linkedinUrl: 'linkedin.com/in/elena-rostova-nlp',
    portfolioUrl: 'github.com/erostova',
    currentTitle: 'Senior Backend & NLP Engineer',
    primaryDomain: 'Data Science & ML',
    yearsOfExperience: 6.5,
    highestEducation: "Master's",
    summary:
      'Backend and natural language processing engineer specializing in high-throughput document extraction pipelines, Python microservices, and relational search indexing.',
    skills: [
      'Python',
      'SQL',
      'TypeScript',
      'Flask',
      'spaCy',
      'PDFPlumber',
      'FastAPI',
      'PostgreSQL',
      'Redis',
      'AWS',
      'Docker',
      'Pytest',
      'GitHub Actions',
      'Entity Recognition',
      'ETL Pipelines',
    ],
    categorizedSkills: {
      languages: ['Python', 'SQL', 'TypeScript'],
      frameworks: ['Flask', 'spaCy', 'PDFPlumber', 'FastAPI'],
      databasesAndCloud: ['PostgreSQL', 'Redis', 'AWS', 'Docker'],
      toolsAndPractices: ['Pytest', 'GitHub Actions'],
      domainAndSoft: ['Entity Recognition', 'ETL Pipelines'],
    },
    education: [
      {
        degree: 'M.S.',
        field: 'Computational Linguistics',
        institution: 'University of Washington',
        graduationYear: '2020',
        gpaOrHonors: '3.92 GPA',
      },
      {
        degree: 'B.S.',
        field: 'Computer Science',
        institution: 'UC Davis',
        graduationYear: '2018',
        gpaOrHonors: 'Magna Cum Laude',
      },
    ],
    experience: [
      {
        title: 'Senior Backend & NLP Engineer',
        company: 'Lexicon AI Systems',
        duration: 'Mar 2022 - Present',
        location: 'San Francisco, CA',
        highlights: [
          'Architected a Flask and spaCy document ingestion pipeline processing 45,000+ PDF filings weekly with 96.4% entity recall.',
          'Indexed structured candidate and contract metadata in PostgreSQL using GIN trigram indexes, cutting query latency from 420ms to 18ms.',
        ],
      },
      {
        title: 'Software Engineer',
        company: 'ClearLedger Analytics',
        duration: 'Jul 2020 - Feb 2022',
        location: 'Seattle, WA',
        highlights: [
          'Built PDFPlumber table-extraction workers for multi-column financial statements.',
          'Maintained containerized REST APIs and automated regression suites in Pytest.',
        ],
      },
    ],
    certifications: ['AWS Certified Solutions Architect - Associate'],
    sourceFileName: 'Elena_Rostova_Resume_2026.pdf',
    sourceFileType: 'PDF',
    fileSizeBytes: 184320,
    rawText:
      'ELENA ROSTOVA\nSan Francisco, CA | elena.rostova@proton.me | +1 (415) 890-4312\nSUMMARY\nBackend and NLP engineer with 6+ years building Python, Flask, spaCy, PDFPlumber, and PostgreSQL document pipelines.\nEXPERIENCE\nLexicon AI Systems - Senior Backend & NLP Engineer (Mar 2022 - Present)\nClearLedger Analytics - Software Engineer (Jul 2020 - Feb 2022)\nEDUCATION\nM.S. Computational Linguistics, University of Washington (2020)\nB.S. Computer Science, UC Davis (2018)',
    status: 'Shortlisted',
    notes: 'Strong match for document extraction & PostgreSQL indexing architecture.',
    parsedAt: '2026-12-10T14:20:00.000Z',
    updatedAt: '2026-12-11T09:15:00.000Z',
  },
  {
    id: 'cand-marcus-vance',
    fullName: 'Marcus Vance',
    email: 'm.vance@hey.com',
    phone: '+1 (512) 643-1988',
    location: 'Austin, TX',
    linkedinUrl: 'linkedin.com/in/marcusvance-eng',
    portfolioUrl: 'github.com/mvance-dev',
    currentTitle: 'Full-Stack Software Engineer',
    primaryDomain: 'Full-Stack Engineering',
    yearsOfExperience: 5.0,
    highestEducation: "Bachelor's",
    summary:
      'Full-stack engineer focused on TypeScript, React, Node.js, and PostgreSQL B2B SaaS platforms with strong emphasis on search ergonomics and accessibility.',
    skills: [
      'TypeScript',
      'JavaScript',
      'Python',
      'SQL',
      'React',
      'Express',
      'Next.js',
      'Tailwind CSS',
      'PostgreSQL',
      'Google Cloud',
      'Docker',
      'Vitest',
      'Playwright',
      'System Design',
    ],
    categorizedSkills: {
      languages: ['TypeScript', 'JavaScript', 'Python', 'SQL'],
      frameworks: ['React', 'Express', 'Next.js', 'Tailwind CSS'],
      databasesAndCloud: ['PostgreSQL', 'Google Cloud', 'Docker'],
      toolsAndPractices: ['Vitest', 'Playwright'],
      domainAndSoft: ['System Design'],
    },
    education: [
      {
        degree: 'B.S.',
        field: 'Software Engineering',
        institution: 'University of Texas at Austin',
        graduationYear: '2021',
        gpaOrHonors: '3.78 GPA',
      },
    ],
    experience: [
      {
        title: 'Full-Stack Software Engineer',
        company: 'BeaconOps Platform',
        duration: 'Jun 2023 - Present',
        location: 'Austin, TX',
        highlights: [
          'Designed multi-facet applicant tracking tables in React and PostgreSQL supporting 120k candidate records.',
          'Reduced API p95 response times by 58% through query optimization and connection pooling.',
        ],
      },
      {
        title: 'Associate Software Developer',
        company: 'Northstar Commerce',
        duration: 'Jun 2021 - May 2023',
        location: 'Austin, TX',
        highlights: [
          'Implemented document preview workflows and CSV/JSON bulk export endpoints.',
        ],
      },
    ],
    certifications: [],
    sourceFileName: 'Marcus_Vance_CV.docx',
    sourceFileType: 'DOCX',
    fileSizeBytes: 92160,
    rawText:
      'MARCUS VANCE\nAustin, TX | m.vance@hey.com | +1 (512) 643-1988\nEXPERIENCE\nBeaconOps Platform - Full-Stack Software Engineer (Jun 2023 - Present)\nNorthstar Commerce - Associate Software Developer (Jun 2021 - May 2023)\nSKILLS\nTypeScript, React, Express, Next.js, Python, PostgreSQL, Docker\nEDUCATION\nB.S. Software Engineering, University of Texas at Austin (2021)',
    status: 'Reviewed',
    notes: '',
    parsedAt: '2026-12-12T10:05:00.000Z',
    updatedAt: '2026-12-12T10:05:00.000Z',
  },
  {
    id: 'cand-priya-nair',
    fullName: 'Dr. Priya Nair',
    email: 'priya.nair@alum.mit.edu',
    phone: '+1 (617) 309-7721',
    location: 'Boston, MA',
    linkedinUrl: 'linkedin.com/in/priyanair-ml',
    portfolioUrl: 'scholar.google.com/priyanair',
    currentTitle: 'Principal Applied Scientist',
    primaryDomain: 'Data Science & ML',
    yearsOfExperience: 8.5,
    highestEducation: 'Ph.D.',
    summary:
      'Applied ML scientist leading information extraction, optical document understanding, and structured knowledge-graph systems for enterprise healthcare and finance.',
    skills: [
      'Python',
      'C++',
      'SQL',
      'PyTorch',
      'spaCy',
      'Hugging Face',
      'Scikit-learn',
      'PostgreSQL',
      'BigQuery',
      'Kubernetes',
      'MLflow',
      'Information Extraction',
      'OCR Pipelines',
      'Technical Leadership',
    ],
    categorizedSkills: {
      languages: ['Python', 'C++', 'SQL'],
      frameworks: ['PyTorch', 'spaCy', 'Hugging Face', 'Scikit-learn'],
      databasesAndCloud: ['PostgreSQL', 'BigQuery', 'Kubernetes'],
      toolsAndPractices: ['MLflow'],
      domainAndSoft: ['Information Extraction', 'OCR Pipelines', 'Technical Leadership'],
    },
    education: [
      {
        degree: 'Ph.D.',
        field: 'Electrical Engineering & Computer Science',
        institution: 'Massachusetts Institute of Technology',
        graduationYear: '2018',
        gpaOrHonors: 'NSF Graduate Research Fellow',
      },
      {
        degree: 'B.Tech',
        field: 'Computer Science & Engineering',
        institution: 'IIT Madras',
        graduationYear: '2013',
        gpaOrHonors: 'Institute Silver Medal',
      },
    ],
    experience: [
      {
        title: 'Principal Applied Scientist',
        company: 'Veridian Health Intelligence',
        duration: 'Jan 2021 - Present',
        location: 'Boston, MA',
        highlights: [
          'Led a 9-person NLP group building layout-aware clinical PDF parsers deployed across 30+ hospital networks.',
          'Published 4 peer-reviewed papers on semi-structured table extraction and entity normalization.',
        ],
      },
      {
        title: 'Senior Research Scientist',
        company: 'Aether Labs',
        duration: 'Aug 2018 - Dec 2020',
        location: 'Cambridge, MA',
        highlights: [
          'Developed custom named-entity recognition pipelines for financial prospectus parsing.',
        ],
      },
    ],
    certifications: [],
    sourceFileName: 'Priya_Nair_Academic_Industry_CV.pdf',
    sourceFileType: 'PDF',
    fileSizeBytes: 245760,
    rawText:
      'DR. PRIYA NAIR\nBoston, MA | priya.nair@alum.mit.edu\nPrincipal Applied Scientist with Ph.D. from MIT.\nSpecializes in Python, PyTorch, spaCy, OCR, Information Extraction, PostgreSQL, Kubernetes.',
    status: 'Shortlisted',
    notes: 'Ideal technical lead for custom extraction benchmarks.',
    parsedAt: '2026-12-13T16:40:00.000Z',
    updatedAt: '2026-12-13T18:10:00.000Z',
  },
  {
    id: 'cand-david-kim',
    fullName: 'David J. Kim',
    email: 'david.kim.infra@gmail.com',
    phone: '+1 (206) 519-0442',
    location: 'Seattle, WA',
    linkedinUrl: 'linkedin.com/in/davidjkim-sre',
    portfolioUrl: 'github.com/dkim-ops',
    currentTitle: 'Staff Cloud & Platform Engineer',
    primaryDomain: 'DevOps & Cloud',
    yearsOfExperience: 7.0,
    highestEducation: "Bachelor's",
    summary:
      'Infrastructure and backend reliability engineer specializing in PostgreSQL high-availability clusters, Terraform automation, and containerized Python/Go workloads.',
    skills: [
      'Go',
      'Python',
      'Bash',
      'SQL',
      'Flask',
      'FastAPI',
      'PostgreSQL',
      'Cloud SQL',
      'Terraform',
      'Kubernetes',
      'AWS',
      'Prometheus',
      'Grafana',
      'Database Reliability',
    ],
    categorizedSkills: {
      languages: ['Go', 'Python', 'Bash', 'SQL'],
      frameworks: ['Flask', 'FastAPI'],
      databasesAndCloud: ['PostgreSQL', 'Cloud SQL', 'Terraform', 'Kubernetes', 'AWS'],
      toolsAndPractices: ['Prometheus', 'Grafana'],
      domainAndSoft: ['Database Reliability'],
    },
    education: [
      {
        degree: 'B.S.',
        field: 'Computer Engineering',
        institution: 'University of Michigan',
        graduationYear: '2019',
        gpaOrHonors: '',
      },
    ],
    experience: [
      {
        title: 'Staff Cloud & Platform Engineer',
        company: 'StrataGrid Cloud',
        duration: 'Apr 2022 - Present',
        location: 'Seattle, WA',
        highlights: [
          'Managed multi-region PostgreSQL clusters exceeding 18 TB with automated failover and zero-downtime migrations.',
          'Built Python Flask internal provisioning APIs reducing environment spin-up time from 2 hours to 4 minutes.',
        ],
      },
    ],
    certifications: ['Certified Kubernetes Administrator (CKA)', 'HashiCorp Terraform Associate'],
    sourceFileName: 'David_Kim_Platform_Engineer.pdf',
    sourceFileType: 'PDF',
    fileSizeBytes: 138400,
    rawText:
      'DAVID J. KIM\nSeattle, WA | david.kim.infra@gmail.com\nStaff Cloud & Platform Engineer\nPostgreSQL, Cloud SQL, Python, Flask, Go, Kubernetes, Terraform, AWS.',
    status: 'New',
    notes: '',
    parsedAt: '2026-12-14T11:30:00.000Z',
    updatedAt: '2026-12-14T11:30:00.000Z',
  },
];

function ensureStoreInitialized(): CandidateRecord[] {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(SEED_CANDIDATES, null, 2), 'utf8');
    return [...SEED_CANDIDATES];
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  if (!raw.trim()) return [];
  return JSON.parse(raw) as CandidateRecord[];
}

function saveAll(records: CandidateRecord[]): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(records, null, 2), 'utf8');
}

export function getAllCandidates(): CandidateRecord[] {
  return ensureStoreInitialized();
}

export function getCandidateById(id: string): CandidateRecord | undefined {
  const all = ensureStoreInitialized();
  return all.find((c) => c.id === id);
}

export function insertCandidates(records: CandidateRecord[]): CandidateRecord[] {
  const existing = ensureStoreInitialized();
  const updated = [...records, ...existing];
  saveAll(updated);
  return records;
}

export function updateCandidate(
  id: string,
  patch: Partial<
    Pick<
      CandidateRecord,
      | 'status'
      | 'notes'
      | 'fullName'
      | 'email'
      | 'phone'
      | 'location'
      | 'currentTitle'
      | 'primaryDomain'
      | 'yearsOfExperience'
      | 'highestEducation'
      | 'summary'
      | 'skills'
      | 'categorizedSkills'
      | 'education'
      | 'experience'
      | 'certifications'
    >
  >
): CandidateRecord | null {
  const all = ensureStoreInitialized();
  const idx = all.findIndex((c) => c.id === id);
  if (idx === -1) return null;

  const updatedRecord: CandidateRecord = {
    ...all[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  all[idx] = updatedRecord;
  saveAll(all);
  return updatedRecord;
}

export function deleteCandidate(id: string): boolean {
  const all = ensureStoreInitialized();
  const next = all.filter((c) => c.id !== id);
  if (next.length === all.length) return false;
  saveAll(next);
  return true;
}

export interface QueryOptions {
  q?: string;
  skills?: string[];
  education?: string;
  domain?: string;
  status?: string;
  minExp?: number;
  sortBy?: 'newest' | 'experience_desc' | 'experience_asc' | 'name_asc';
}

function buildFacets(all: CandidateRecord[]): CandidateFacets {
  const domainMap = new Map<string, number>();
  const eduMap = new Map<string, number>();
  const skillMap = new Map<string, { label: string; count: number }>();
  const statusCounts: Record<CandidateStatus, number> = {
    New: 0,
    Reviewed: 0,
    Shortlisted: 0,
    Archived: 0,
  };

  for (const c of all) {
    statusCounts[c.status] = (statusCounts[c.status] ?? 0) + 1;

    if (c.primaryDomain) {
      domainMap.set(c.primaryDomain, (domainMap.get(c.primaryDomain) ?? 0) + 1);
    }
    if (c.highestEducation) {
      eduMap.set(c.highestEducation, (eduMap.get(c.highestEducation) ?? 0) + 1);
    }
    for (const s of c.skills) {
      const key = s.toLowerCase();
      const prev = skillMap.get(key);
      if (prev) {
        prev.count += 1;
      } else {
        skillMap.set(key, { label: s, count: 1 });
      }
    }
  }

  return {
    totalCount: all.length,
    domains: Array.from(domainMap.entries())
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value)),
    educationLevels: Array.from(eduMap.entries())
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value)),
    topSkills: Array.from(skillMap.values())
      .map((item) => ({ value: item.label, count: item.count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
      .slice(0, 20),
    statusCounts,
  };
}

export function queryCandidates(opts: QueryOptions): CandidateQueryResponse {
  const all = ensureStoreInitialized();
  const facets = buildFacets(all);

  let results = [...all];

  if (opts.status && opts.status !== 'All') {
    results = results.filter((c) => c.status === opts.status);
  }

  if (opts.domain && opts.domain !== 'All') {
    results = results.filter((c) => c.primaryDomain.toLowerCase() === opts.domain!.toLowerCase());
  }

  if (opts.education && opts.education !== 'All') {
    results = results.filter(
      (c) => c.highestEducation.toLowerCase() === opts.education!.toLowerCase()
    );
  }

  if (typeof opts.minExp === 'number' && !Number.isNaN(opts.minExp) && opts.minExp > 0) {
    results = results.filter((c) => c.yearsOfExperience >= opts.minExp!);
  }

  if (opts.skills && opts.skills.length > 0) {
    const required = opts.skills.map((s) => s.toLowerCase().trim()).filter(Boolean);
    results = results.filter((c) => {
      const candidateSkillSet = new Set(c.skills.map((s) => s.toLowerCase()));
      return required.every((req) => candidateSkillSet.has(req));
    });
  }

  if (opts.q && opts.q.trim()) {
    const terms = opts.q
      .toLowerCase()
      .split(/\s+/)
      .map((t) => t.trim())
      .filter(Boolean);

    results = results.filter((c) => {
      const haystack = [
        c.fullName,
        c.email,
        c.location,
        c.currentTitle,
        c.primaryDomain,
        c.highestEducation,
        c.summary,
        c.notes,
        c.sourceFileName,
        ...c.skills,
        ...c.certifications,
        ...c.education.map((e) => `${e.degree} ${e.field} ${e.institution} ${e.graduationYear}`),
        ...c.experience.map((e) => `${e.title} ${e.company} ${e.highlights.join(' ')}`),
        c.rawText,
      ]
        .join(' ')
        .toLowerCase();

      return terms.every((term) => haystack.includes(term));
    });
  }

  const sortBy = opts.sortBy ?? 'newest';
  results.sort((a, b) => {
    if (sortBy === 'experience_desc') return b.yearsOfExperience - a.yearsOfExperience;
    if (sortBy === 'experience_asc') return a.yearsOfExperience - b.yearsOfExperience;
    if (sortBy === 'name_asc') return a.fullName.localeCompare(b.fullName);
    return new Date(b.parsedAt).getTime() - new Date(a.parsedAt).getTime();
  });

  return {
    candidates: results,
    total: results.length,
    facets,
  };
}
