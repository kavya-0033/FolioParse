import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { parseResumeFile, parseResumeText } from './server/parser.ts';
import {
  deleteCandidate,
  getCandidateById,
  insertCandidates,
  queryCandidates,
  updateCandidate,
  type QueryOptions,
} from './server/repository.ts';
import type { CandidateRecord } from './src/types/candidate.ts';

const PORT = 3000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB per resume file
    files: 10,
  },
});

function csvEscape(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildQueryOpts(req: Request): QueryOptions {
  const q = typeof req.query.q === 'string' ? req.query.q : undefined;
  const skillsParam = typeof req.query.skills === 'string' ? req.query.skills : '';
  const skills = skillsParam
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const education = typeof req.query.education === 'string' ? req.query.education : undefined;
  const domain = typeof req.query.domain === 'string' ? req.query.domain : undefined;
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const minExpRaw = typeof req.query.minExp === 'string' ? Number(req.query.minExp) : undefined;
  const sortBy =
    req.query.sortBy === 'experience_desc' ||
    req.query.sortBy === 'experience_asc' ||
    req.query.sortBy === 'name_asc' ||
    req.query.sortBy === 'newest'
      ? req.query.sortBy
      : 'newest';

  return {
    q,
    skills,
    education,
    domain,
    status,
    minExp: Number.isFinite(minExpRaw) ? minExpRaw : undefined,
    sortBy,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Search & list candidates
  app.get('/api/candidates', (req: Request, res: Response) => {
    try {
      const response = queryCandidates(buildQueryOpts(req));
      res.json(response);
    } catch (error) {
      console.error('Failed to query candidates:', error);
      res.status(500).json({ error: 'Failed to load candidates from repository.' });
    }
  });

  // Export filtered candidates as CSV or JSON
  app.get('/api/candidates/export', (req: Request, res: Response) => {
    try {
      const { candidates } = queryCandidates(buildQueryOpts(req));
      const format = req.query.format === 'json' ? 'json' : 'csv';

      if (format === 'json') {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', 'attachment; filename="candidates_export.json"');
        res.send(JSON.stringify(candidates, null, 2));
        return;
      }

      const headers = [
        'Full Name',
        'Email',
        'Phone',
        'Location',
        'Current Title',
        'Primary Domain',
        'Years Experience',
        'Highest Education',
        'Education Details',
        'Skills',
        'Status',
        'Source File',
        'Parsed At',
      ];

      const rows = candidates.map((c) => {
        const eduSummary = c.education
          .map((e) => `${e.degree} ${e.field} - ${e.institution} (${e.graduationYear})`.trim())
          .join(' | ');
        return [
          c.fullName,
          c.email,
          c.phone,
          c.location,
          c.currentTitle,
          c.primaryDomain,
          c.yearsOfExperience,
          c.highestEducation,
          eduSummary,
          c.skills.join('; '),
          c.status,
          c.sourceFileName,
          c.parsedAt,
        ]
          .map(csvEscape)
          .join(',');
      });

      const csv = [headers.join(','), ...rows].join('\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="candidates_export.csv"');
      res.send(csv);
    } catch (error) {
      console.error('Export failed:', error);
      res.status(500).json({ error: 'Failed to export candidates.' });
    }
  });

  // Get single candidate
  app.get('/api/candidates/:id', (req: Request, res: Response) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const candidate = getCandidateById(id);
    if (!candidate) {
      res.status(404).json({ error: 'Candidate not found.' });
      return;
    }
    res.json({ candidate });
  });

  // Parse uploaded PDF/DOCX/DOC/TXT files OR pasted text
  app.post('/api/resumes/parse', upload.array('files', 10), async (req: Request, res: Response) => {
    try {
      const files = (req.files as Express.Multer.File[] | undefined) ?? [];
      const pastedText = typeof req.body?.text === 'string' ? req.body.text : '';
      const label = typeof req.body?.label === 'string' ? req.body.label : undefined;

      if (files.length === 0 && !pastedText.trim()) {
        res.status(400).json({ error: 'Upload at least one resume file (PDF, DOCX, TXT) or paste resume text.' });
        return;
      }

      const parsed: CandidateRecord[] = [];
      const errors: Array<{ fileName: string; message: string }> = [];

      if (files.length > 0) {
        for (const file of files) {
          try {
            const record = await parseResumeFile({
              buffer: file.buffer,
              fileName: file.originalname,
              mimeType: file.mimetype,
            });
            parsed.push(record);
          } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to extract resume.';
            errors.push({ fileName: file.originalname, message });
          }
        }
      } else {
        try {
          const record = await parseResumeText({ text: pastedText, label });
          parsed.push(record);
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to extract resume text.';
          errors.push({ fileName: label || 'Pasted Resume', message });
        }
      }

      if (parsed.length > 0) {
        insertCandidates(parsed);
      }

      if (parsed.length === 0 && errors.length > 0) {
        res.status(422).json({
          error: errors[0].message,
          parsed: [],
          errors,
        });
        return;
      }

      res.status(201).json({ parsed, errors });
    } catch (error) {
      console.error('Resume parse route failed:', error);
      const message = error instanceof Error ? error.message : 'Unexpected server error while parsing resume.';
      res.status(500).json({ error: message });
    }
  });

  // Update candidate details, status, or notes
  app.patch('/api/candidates/:id', (req: Request, res: Response) => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const updated = updateCandidate(id, req.body ?? {});
      if (!updated) {
        res.status(404).json({ error: 'Candidate not found.' });
        return;
      }
      res.json({ candidate: updated });
    } catch (error) {
      console.error('Failed to update candidate:', error);
      res.status(500).json({ error: 'Failed to update candidate record.' });
    }
  });

  // Delete candidate
  app.delete('/api/candidates/:id', (req: Request, res: Response) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const removed = deleteCandidate(id);
    if (!removed) {
      res.status(404).json({ error: 'Candidate not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Vite middleware in dev, static assets in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FolioParse server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
