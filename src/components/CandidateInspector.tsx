import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  Phone,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import type { CandidateRecord, CandidateStatus } from '../types/candidate.ts';

interface CandidateInspectorProps {
  candidate: CandidateRecord;
  onClose: () => void;
  onUpdate: (id: string, patch: Partial<CandidateRecord>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onSkillClick: (skill: string) => void;
}

type InspectorTab = 'overview' | 'history' | 'source';

const STATUS_OPTIONS: CandidateStatus[] = ['New', 'Reviewed', 'Shortlisted', 'Archived'];

function statusTextClass(status: CandidateStatus): string {
  switch (status) {
    case 'Shortlisted':
      return 'text-emerald-700 font-semibold';
    case 'Reviewed':
      return 'text-slate-800 font-medium';
    case 'New':
      return 'text-blue-700 font-semibold';
    case 'Archived':
      return 'text-slate-500 font-normal';
  }
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function CandidateInspector({
  candidate,
  onClose,
  onUpdate,
  onDelete,
  onSkillClick,
}: CandidateInspectorProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [notes, setNotes] = useState(candidate.notes);
  const [notesSaved, setNotesSaved] = useState(false);

  // Edit form fields
  const [editForm, setEditForm] = useState({
    fullName: candidate.fullName,
    currentTitle: candidate.currentTitle,
    email: candidate.email,
    phone: candidate.phone,
    location: candidate.location,
    primaryDomain: candidate.primaryDomain,
    yearsOfExperience: String(candidate.yearsOfExperience),
    highestEducation: candidate.highestEducation,
    summary: candidate.summary,
    skillsCsv: candidate.skills.join(', '),
  });

  useEffect(() => {
    setIsEditing(false);
    setConfirmDelete(false);
    setNotes(candidate.notes);
    setNotesSaved(false);
    setEditForm({
      fullName: candidate.fullName,
      currentTitle: candidate.currentTitle,
      email: candidate.email,
      phone: candidate.phone,
      location: candidate.location,
      primaryDomain: candidate.primaryDomain,
      yearsOfExperience: String(candidate.yearsOfExperience),
      highestEducation: candidate.highestEducation,
      summary: candidate.summary,
      skillsCsv: candidate.skills.join(', '),
    });
  }, [candidate]);

  const handleStatusChange = async (nextStatus: CandidateStatus) => {
    setIsSaving(true);
    try {
      await onUpdate(candidate.id, { status: nextStatus });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const parsedSkills = editForm.skillsCsv
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const uniqueSkills = Array.from(new Set(parsedSkills));
      const years = Number(editForm.yearsOfExperience);

      await onUpdate(candidate.id, {
        fullName: editForm.fullName.trim() || candidate.fullName,
        currentTitle: editForm.currentTitle.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone.trim(),
        location: editForm.location.trim(),
        primaryDomain: editForm.primaryDomain.trim() || 'General',
        yearsOfExperience: Number.isFinite(years) && years >= 0 ? years : candidate.yearsOfExperience,
        highestEducation: editForm.highestEducation.trim() || 'Unspecified',
        summary: editForm.summary.trim(),
        skills: uniqueSkills,
      });
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveNotes = async () => {
    setIsSaving(true);
    try {
      await onUpdate(candidate.id, { notes });
      setNotesSaved(true);
      setTimeout(() => setNotesSaved(false), 2000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyRaw = async () => {
    try {
      await navigator.clipboard.writeText(candidate.rawText);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const skillRows: Array<{ label: string; items: string[] }> = [
    { label: 'Languages', items: candidate.categorizedSkills.languages },
    { label: 'Frameworks & Libraries', items: candidate.categorizedSkills.frameworks },
    { label: 'Databases & Cloud', items: candidate.categorizedSkills.databasesAndCloud },
    { label: 'Tools & Practices', items: candidate.categorizedSkills.toolsAndPractices },
    { label: 'Domain & Leadership', items: candidate.categorizedSkills.domainAndSoft },
  ].filter((row) => row.items && row.items.length > 0);

  return (
    <aside
      aria-label="Candidate detail inspector"
      className="w-full xl:w-[500px] shrink-0 bg-white border-l border-slate-200 flex flex-col h-full overflow-hidden"
    >
      {/* Top Header */}
      <div className="px-6 py-5 border-b border-slate-200 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs text-slate-500 flex items-center gap-2">
              <span>{candidate.primaryDomain}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{candidate.yearsOfExperience} yrs exp</span>
              <span aria-hidden="true">·</span>
              <span>{candidate.highestEducation}</span>
            </div>
            <h2 className="text-xl font-semibold text-slate-900 mt-1 truncate">
              {candidate.fullName}
            </h2>
            <p className="text-sm text-slate-600 truncate">{candidate.currentTitle}</p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setIsEditing((prev) => !prev)}
              aria-label="Edit extracted fields"
              title="Edit extracted fields"
              className={`p-2 rounded-md transition-colors ${
                isEditing
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete((prev) => !prev)}
              aria-label="Delete candidate"
              title="Delete candidate"
              className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close inspector"
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {confirmDelete && (
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-md text-xs">
            <span className="text-red-800 font-medium">
              Remove {candidate.fullName} from the repository?
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2.5 py-1 text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => onDelete(candidate.id)}
                className="px-2.5 py-1 text-white bg-red-600 hover:bg-red-700 rounded font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        )}

        {/* Contact Row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
          {candidate.email && (
            <a
              href={`mailto:${candidate.email}`}
              className="inline-flex items-center gap-1.5 hover:text-blue-700 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span>{candidate.email}</span>
            </a>
          )}
          {candidate.phone && (
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span>{candidate.phone}</span>
            </span>
          )}
          {candidate.location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{candidate.location}</span>
            </span>
          )}
          {candidate.linkedinUrl && (
            <span className="inline-flex items-center gap-1 text-slate-600">
              <ExternalLink className="w-3 h-3 text-slate-400" />
              <span className="truncate max-w-[180px]">{candidate.linkedinUrl}</span>
            </span>
          )}
        </div>

        {/* Status Segmented Selector */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
            {STATUS_OPTIONS.map((st) => (
              <button
                key={st}
                type="button"
                disabled={isSaving}
                onClick={() => handleStatusChange(st)}
                className={`px-2.5 py-1 text-xs rounded transition-colors whitespace-nowrap shrink-0 ${
                  candidate.status === st
                    ? `bg-white shadow-xs ${statusTextClass(st)}`
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap">
            Parsed {formatDate(candidate.parsedAt)}
          </span>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      {!isEditing && (
        <div className="px-6 border-b border-slate-200 flex items-center gap-6 text-xs font-medium">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`py-3 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'overview'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Overview & Skills
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`py-3 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'history'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Experience & Education
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('source')}
            className={`py-3 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'source'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Raw Text & Notes
          </button>
        </div>
      )}

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-6 py-5">
        {isEditing ? (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={editForm.fullName}
                  onChange={(e) => setEditForm((f) => ({ ...f, fullName: e.target.value }))}
                  className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Current Title</label>
                <input
                  type="text"
                  value={editForm.currentTitle}
                  onChange={(e) => setEditForm((f) => ({ ...f, currentTitle: e.target.value }))}
                  className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
                <input
                  type="text"
                  value={editForm.phone}
                  onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={editForm.location}
                  onChange={(e) => setEditForm((f) => ({ ...f, location: e.target.value }))}
                  className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Primary Domain</label>
                <input
                  type="text"
                  value={editForm.primaryDomain}
                  onChange={(e) => setEditForm((f) => ({ ...f, primaryDomain: e.target.value }))}
                  className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Years of Experience
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={editForm.yearsOfExperience}
                  onChange={(e) => setEditForm((f) => ({ ...f, yearsOfExperience: e.target.value }))}
                  className="w-full px-3 py-1.5 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Highest Education
                </label>
                <input
                  type="text"
                  value={editForm.highestEducation}
                  onChange={(e) => setEditForm((f) => ({ ...f, highestEducation: e.target.value }))}
                  className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Summary</label>
              <textarea
                rows={3}
                value={editForm.summary}
                onChange={(e) => setEditForm((f) => ({ ...f, summary: e.target.value }))}
                className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Indexed Skills (comma-separated)
              </label>
              <textarea
                rows={3}
                value={editForm.skillsCsv}
                onChange={(e) => setEditForm((f) => ({ ...f, skillsCsv: e.target.value }))}
                className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        ) : activeTab === 'overview' ? (
          <div className="space-y-6">
            {candidate.summary && (
              <section>
                <h3 className="text-xs font-semibold text-slate-500 mb-2">Profile Summary</h3>
                <p className="text-sm text-slate-700 leading-relaxed">{candidate.summary}</p>
              </section>
            )}

            <section className="pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold text-slate-500">
                  Categorized Skills ({candidate.skills.length})
                </h3>
                <span className="text-xs text-slate-400">Click any skill to filter repository</span>
              </div>

              {skillRows.length > 0 ? (
                <div className="divide-y divide-slate-200 border-y border-slate-200">
                  {skillRows.map((row) => (
                    <div key={row.label} className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div className="text-xs font-medium text-slate-500">{row.label}</div>
                      <div className="sm:col-span-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-800">
                        {row.items.map((skill, idx) => (
                          <React.Fragment key={skill}>
                            <button
                              type="button"
                              onClick={() => onSkillClick(skill)}
                              className="text-left text-slate-800 hover:text-blue-700 hover:underline transition-colors"
                            >
                              {skill}
                            </button>
                            {idx < row.items.length - 1 && (
                              <span aria-hidden="true" className="text-slate-300">
                                ·
                              </span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  {candidate.skills.length > 0
                    ? candidate.skills.join(' · ')
                    : 'No categorized skills extracted.'}
                </p>
              )}
            </section>

            {candidate.education.length > 0 && (
              <section className="pt-4 border-t border-slate-200">
                <h3 className="text-xs font-semibold text-slate-500 mb-3">Education Snapshot</h3>
                <div className="space-y-2.5">
                  {candidate.education.map((edu, i) => (
                    <div key={`${edu.institution}-${i}`} className="text-sm">
                      <div className="font-medium text-slate-900">
                        {[edu.degree, edu.field].filter(Boolean).join(' in ')}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                        <span>{edu.institution}</span>
                        {edu.graduationYear && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{edu.graduationYear}</span>
                          </>
                        )}
                        {edu.gpaOrHonors && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{edu.gpaOrHonors}</span>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {candidate.certifications.length > 0 && (
              <section className="pt-4 border-t border-slate-200">
                <h3 className="text-xs font-semibold text-slate-500 mb-2">Certifications</h3>
                <ul className="space-y-1 text-sm text-slate-700">
                  {candidate.certifications.map((cert) => (
                    <li key={cert}>{cert}</li>
                  ))}
                </ul>
              </section>
            )}

            <section className="pt-4 border-t border-slate-200">
              <h3 className="text-xs font-semibold text-slate-500 mb-2">Source Document</h3>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate font-medium text-slate-800">{candidate.sourceFileName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{candidate.sourceFileType}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {Math.max(1, Math.round(candidate.fileSizeBytes / 1024))} KB
                </span>
              </div>
            </section>
          </div>
        ) : activeTab === 'history' ? (
          <div className="space-y-6">
            <section>
              <h3 className="text-xs font-semibold text-slate-500 mb-3">
                Work Experience ({candidate.experience.length})
              </h3>
              {candidate.experience.length === 0 ? (
                <p className="text-sm text-slate-500">No work history extracted from document.</p>
              ) : (
                <div className="divide-y divide-slate-200 border-y border-slate-200">
                  {candidate.experience.map((exp, idx) => (
                    <div key={`${exp.company}-${idx}`} className="py-4 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold text-slate-900">{exp.title}</div>
                          <div className="text-xs text-slate-600 mt-0.5">
                            {exp.company}
                            {exp.location ? ` · ${exp.location}` : ''}
                          </div>
                        </div>
                        <span className="text-xs font-mono text-slate-500 whitespace-nowrap shrink-0">
                          {exp.duration}
                        </span>
                      </div>
                      {exp.highlights.length > 0 && (
                        <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 leading-relaxed">
                          {exp.highlights.map((item, hi) => (
                            <li key={hi}>{item}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h3 className="text-xs font-semibold text-slate-500 mb-3">
                Academic Credentials ({candidate.education.length})
              </h3>
              {candidate.education.length === 0 ? (
                <p className="text-sm text-slate-500">No formal education entries extracted.</p>
              ) : (
                <div className="divide-y divide-slate-200 border-y border-slate-200">
                  {candidate.education.map((edu, idx) => (
                    <div key={`${edu.institution}-${idx}`} className="py-3 flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium text-slate-900">
                          {[edu.degree, edu.field].filter(Boolean).join(' — ')}
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5">
                          {edu.institution}
                          {edu.gpaOrHonors ? ` · ${edu.gpaOrHonors}` : ''}
                        </div>
                      </div>
                      {edu.graduationYear && (
                        <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                          {edu.graduationYear}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          <div className="space-y-6">
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="recruiter-notes" className="text-xs font-semibold text-slate-500">
                  Reviewer Notes
                </label>
                {notesSaved && (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                    <Check className="w-3.5 h-3.5" />
                    Saved
                  </span>
                )}
              </div>
              <textarea
                id="recruiter-notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add interview feedback, role fit notes, or follow-up items..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleSaveNotes}
                  className="px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors"
                >
                  Save Notes
                </button>
              </div>
            </section>

            <section className="pt-4 border-t border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-500">Extracted Document Text</h3>
                <button
                  type="button"
                  onClick={handleCopyRaw}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedText ? 'Copied' : 'Copy Text'}</span>
                </button>
              </div>
              <pre className="p-3.5 bg-slate-50 border border-slate-200 rounded-md text-xs font-mono text-slate-700 whitespace-pre-wrap break-words leading-relaxed max-h-[360px] overflow-y-auto">
                {candidate.rawText || 'No raw text available for this document.'}
              </pre>
            </section>
          </div>
        )}
      </div>
    </aside>
  );
}
