import { GoogleGenAI, Type, type Schema } from '@google/genai';
import mammoth from 'mammoth';
import { extractText } from 'unpdf';
import type {
  CandidateRecord,
  EducationEntry,
  ExperienceEntry,
  SkillCategories,
  SourceFileType,
} from '../src/types/candidate.ts';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your API key in Settings > Secrets to enable resume extraction.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const resumeExtractionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    fullName: {
      type: Type.STRING,
      description: 'Candidate full name as shown on the resume.',
    },
    email: {
      type: Type.STRING,
      description: 'Primary email address, or empty string if absent.',
    },
    phone: {
      type: Type.STRING,
      description: 'Primary phone number, or empty string if absent.',
    },
    location: {
      type: Type.STRING,
      description: 'City, State/Region, or Country of the candidate, or empty string if absent.',
    },
    linkedinUrl: {
      type: Type.STRING,
      description: 'LinkedIn profile URL if present, otherwise empty string.',
    },
    portfolioUrl: {
      type: Type.STRING,
      description: 'GitHub, personal website, or portfolio URL if present, otherwise empty string.',
    },
    currentTitle: {
      type: Type.STRING,
      description: 'Most recent or target professional title (e.g., Senior Backend Engineer).',
    },
    primaryDomain: {
      type: Type.STRING,
      description:
        'Single concise engineering/professional category such as Backend Engineering, Full-Stack Engineering, Frontend Engineering, Data Science & ML, DevOps & Cloud, Product Management, Design, Mobile Engineering, Security Engineering, or Operations.',
    },
    yearsOfExperience: {
      type: Type.NUMBER,
      description:
        'Estimated total years of professional work experience as a non-negative number rounded to 1 decimal place.',
    },
    highestEducation: {
      type: Type.STRING,
      description:
        'Normalize to one of: "Ph.D.", "Master\'s", "Bachelor\'s", "Associate\'s", "Certificate / Bootcamp", or "Unspecified".',
    },
    summary: {
      type: Type.STRING,
      description: 'Concise 2-3 sentence objective summary of the candidate profile and core strengths.',
    },
    categorizedSkills: {
      type: Type.OBJECT,
      properties: {
        languages: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Programming, scripting, or query languages (e.g., Python, TypeScript, SQL).',
        },
        frameworks: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Frameworks and libraries (e.g., Flask, Django, React, spaCy, PyTorch).',
        },
        databasesAndCloud: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Databases, caches, and cloud platforms (e.g., PostgreSQL, Redis, AWS, Docker).',
        },
        toolsAndPractices: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Developer tools, testing, CI/CD, and methodologies (e.g., Git, GitHub Actions, Pytest).',
        },
        domainAndSoft: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Domain specialties and leadership capabilities (e.g., NLP, ETL Pipelines, Technical Mentorship).',
        },
      },
      required: ['languages', 'frameworks', 'databasesAndCloud', 'toolsAndPractices', 'domainAndSoft'],
    },
    education: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          degree: { type: Type.STRING, description: 'Degree earned or pursued (e.g., B.S., M.S., Ph.D.).' },
          field: { type: Type.STRING, description: 'Major or field of study (e.g., Computer Science).' },
          institution: { type: Type.STRING, description: 'University or institution name.' },
          graduationYear: { type: Type.STRING, description: 'Graduation year or expected year, or empty string.' },
          gpaOrHonors: { type: Type.STRING, description: 'GPA or academic honors if mentioned, else empty string.' },
        },
        required: ['degree', 'field', 'institution', 'graduationYear', 'gpaOrHonors'],
      },
    },
    experience: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'Role or job title.' },
          company: { type: Type.STRING, description: 'Employer or organization name.' },
          duration: { type: Type.STRING, description: 'Date range (e.g., Jan 2022 - Present).' },
          location: { type: Type.STRING, description: 'Job location if listed, else empty string.' },
          highlights: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Up to 4 concise bullet highlights of responsibilities and measurable outcomes.',
          },
        },
        required: ['title', 'company', 'duration', 'location', 'highlights'],
      },
    },
    certifications: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Professional certifications or licenses mentioned on the resume.',
    },
    extractedPlainText: {
      type: Type.STRING,
      description: 'Clean plain-text transcription of the resume content if reading directly from a PDF file.',
    },
  },
  required: [
    'fullName',
    'email',
    'phone',
    'location',
    'linkedinUrl',
    'portfolioUrl',
    'currentTitle',
    'primaryDomain',
    'yearsOfExperience',
    'highestEducation',
    'summary',
    'categorizedSkills',
    'education',
    'experience',
    'certifications',
    'extractedPlainText',
  ],
};

interface ExtractedPayload {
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
  categorizedSkills: SkillCategories;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  certifications: string[];
  extractedPlainText: string;
}

function detectFileType(fileName: string, mimeType: string): SourceFileType {
  const lower = fileName.toLowerCase();
  if (mimeType === 'application/pdf' || lower.endsWith('.pdf')) return 'PDF';
  if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    lower.endsWith('.docx')
  ) {
    return 'DOCX';
  }
  if (mimeType === 'application/msword' || lower.endsWith('.doc')) return 'DOC';
  return 'TXT';
}

function cleanTextFromLegacyDoc(buffer: Buffer): string {
  const utf8 = buffer.toString('utf8');
  const asciiRuns = utf8.match(/[\x20-\x7E\r\n\t]{4,}/g) ?? [];
  return asciiRuns
    .join('\n')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function deduplicateSkills(categories: SkillCategories): string[] {
  const seen = new Set<string>();
  const combined: string[] = [];
  const groups = [
    categories.languages,
    categories.frameworks,
    categories.databasesAndCloud,
    categories.toolsAndPractices,
    categories.domainAndSoft,
  ];
  for (const group of groups) {
    for (const raw of group ?? []) {
      const cleaned = raw.trim();
      if (!cleaned) continue;
      const key = cleaned.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(cleaned);
      }
    }
  }
  return combined;
}

const SYSTEM_PROMPT = `You are an automated resume parsing and entity-categorization engine.
Extract accurate, factual candidate information strictly from the provided resume document without fabricating or extrapolating unstated credentials.
Normalize skill names cleanly (e.g., "PostgreSQL" instead of "postgres", "React" instead of "React.js" unless distinct, "Python", "spaCy", "PDFPlumber", "Flask").
Categorize skills into languages, frameworks, databasesAndCloud, toolsAndPractices, and domainAndSoft without repeating identical entries across categories when avoidable.
Calculate yearsOfExperience conservatively from stated employment timelines.
If a field is not present in the resume, return an empty string or empty array.`;

export async function parseResumeFile(params: {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
}): Promise<CandidateRecord> {
  const { buffer, fileName, mimeType } = params;
  const sourceFileType = detectFileType(fileName, mimeType);
  const ai = getAiClient();

  let preExtractedText = '';
  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

  if (sourceFileType === 'PDF') {
    try {
      const pdfResult = await extractText(new Uint8Array(buffer), { mergePages: true });
      preExtractedText = (pdfResult.text ?? '').trim();
    } catch (err) {
      console.warn(`unpdf text pre-extraction failed for ${fileName}, relying on Gemini PDF vision:`, err);
    }

    parts.push({
      inlineData: {
        mimeType: 'application/pdf',
        data: buffer.toString('base64'),
      },
    });
    parts.push({
      text: `Parse and categorize all candidate details, skills, experience, and education from the attached PDF resume ("${fileName}").`,
    });
  } else if (sourceFileType === 'DOCX') {
    const result = await mammoth.extractRawText({ buffer });
    preExtractedText = (result.value ?? '').trim();
    if (!preExtractedText || preExtractedText.length < 20) {
      throw new Error(`Could not extract readable text from DOCX file "${fileName}".`);
    }
    parts.push({
      text: `Resume file: "${fileName}"\n\n---\n${preExtractedText}\n---\n\nParse and categorize all candidate details, skills, experience, and education.`,
    });
  } else if (sourceFileType === 'DOC') {
    preExtractedText = cleanTextFromLegacyDoc(buffer);
    if (!preExtractedText || preExtractedText.length < 30) {
      throw new Error(
        `Legacy binary .doc file "${fileName}" could not be reliably decoded. Please convert to .docx or .pdf.`
      );
    }
    parts.push({
      text: `Resume file: "${fileName}"\n\n---\n${preExtractedText}\n---\n\nParse and categorize all candidate details, skills, experience, and education.`,
    });
  } else {
    preExtractedText = buffer.toString('utf8').trim();
    if (!preExtractedText || preExtractedText.length < 20) {
      throw new Error(`File "${fileName}" contains insufficient text to parse.`);
    }
    parts.push({
      text: `Resume file: "${fileName}"\n\n---\n${preExtractedText}\n---\n\nParse and categorize all candidate details, skills, experience, and education.`,
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: { parts },
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: 'application/json',
      responseSchema: resumeExtractionSchema,
    },
  });

  const rawJson = (response.text ?? '').trim();
  if (!rawJson) {
    throw new Error(`Extraction engine returned an empty response for "${fileName}".`);
  }

  const parsed = JSON.parse(rawJson) as ExtractedPayload;
  return buildCandidateRecord({
    parsed,
    sourceFileName: fileName,
    sourceFileType,
    fileSizeBytes: buffer.length,
    rawText: preExtractedText || parsed.extractedPlainText || '',
  });
}

export async function parseResumeText(params: {
  text: string;
  label?: string;
}): Promise<CandidateRecord> {
  const cleaned = params.text.trim();
  if (cleaned.length < 20) {
    throw new Error('Please provide at least a few lines of resume text to extract candidate details.');
  }

  const ai = getAiClient();
  const label = params.label?.trim() || 'Pasted Resume';

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Resume source: "${label}"\n\n---\n${cleaned}\n---\n\nParse and categorize all candidate details, skills, experience, and education.`,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: 'application/json',
      responseSchema: resumeExtractionSchema,
    },
  });

  const rawJson = (response.text ?? '').trim();
  if (!rawJson) {
    throw new Error('Extraction engine returned an empty response.');
  }

  const parsed = JSON.parse(rawJson) as ExtractedPayload;
  return buildCandidateRecord({
    parsed,
    sourceFileName: label,
    sourceFileType: 'PASTE',
    fileSizeBytes: Buffer.byteLength(cleaned, 'utf8'),
    rawText: cleaned,
  });
}

function buildCandidateRecord(input: {
  parsed: ExtractedPayload;
  sourceFileName: string;
  sourceFileType: SourceFileType;
  fileSizeBytes: number;
  rawText: string;
}): CandidateRecord {
  const { parsed, sourceFileName, sourceFileType, fileSizeBytes, rawText } = input;
  const now = new Date().toISOString();

  const categorizedSkills: SkillCategories = {
    languages: (parsed.categorizedSkills?.languages ?? []).map((s) => s.trim()).filter(Boolean),
    frameworks: (parsed.categorizedSkills?.frameworks ?? []).map((s) => s.trim()).filter(Boolean),
    databasesAndCloud: (parsed.categorizedSkills?.databasesAndCloud ?? []).map((s) => s.trim()).filter(Boolean),
    toolsAndPractices: (parsed.categorizedSkills?.toolsAndPractices ?? []).map((s) => s.trim()).filter(Boolean),
    domainAndSoft: (parsed.categorizedSkills?.domainAndSoft ?? []).map((s) => s.trim()).filter(Boolean),
  };

  return {
    id: crypto.randomUUID(),
    fullName: parsed.fullName?.trim() || 'Unnamed Candidate',
    email: parsed.email?.trim() || '',
    phone: parsed.phone?.trim() || '',
    location: parsed.location?.trim() || '',
    linkedinUrl: parsed.linkedinUrl?.trim() || '',
    portfolioUrl: parsed.portfolioUrl?.trim() || '',
    currentTitle: parsed.currentTitle?.trim() || 'Candidate',
    primaryDomain: parsed.primaryDomain?.trim() || 'General',
    yearsOfExperience:
      typeof parsed.yearsOfExperience === 'number' && !Number.isNaN(parsed.yearsOfExperience)
        ? Math.max(0, Math.round(parsed.yearsOfExperience * 10) / 10)
        : 0,
    highestEducation: parsed.highestEducation?.trim() || 'Unspecified',
    summary: parsed.summary?.trim() || '',
    skills: deduplicateSkills(categorizedSkills),
    categorizedSkills,
    education: (parsed.education ?? []).map((ed) => ({
      degree: ed.degree?.trim() || '',
      field: ed.field?.trim() || '',
      institution: ed.institution?.trim() || '',
      graduationYear: ed.graduationYear?.trim() || '',
      gpaOrHonors: ed.gpaOrHonors?.trim() || '',
    })),
    experience: (parsed.experience ?? []).map((exp) => ({
      title: exp.title?.trim() || '',
      company: exp.company?.trim() || '',
      duration: exp.duration?.trim() || '',
      location: exp.location?.trim() || '',
      highlights: (exp.highlights ?? []).map((h) => h.trim()).filter(Boolean),
    })),
    certifications: (parsed.certifications ?? []).map((c) => c.trim()).filter(Boolean),
    sourceFileName,
    sourceFileType,
    fileSizeBytes,
    rawText,
    status: 'New',
    notes: '',
    parsedAt: now,
    updatedAt: now,
  };
}
