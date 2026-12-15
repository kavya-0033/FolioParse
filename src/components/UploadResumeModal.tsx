import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, FileText, Loader2, Trash2, Upload, X } from 'lucide-react';
import { SAMPLE_RESUMES } from '../data/sampleResumes.ts';
import type { CandidateRecord, ParseResumeBatchResponse } from '../types/candidate.ts';

interface UploadResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onParsedSuccess: (records: CandidateRecord[]) => void;
}

type TabMode = 'files' | 'paste';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function UploadResumeModal({
  isOpen,
  onClose,
  onParsedSuccess,
}: UploadResumeModalProps) {
  const [mode, setMode] = useState<TabMode>('files');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [pastedText, setPastedText] = useState('');
  const [pasteLabel, setPasteLabel] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [partialWarnings, setPartialWarnings] = useState<Array<{ fileName: string; message: string }>>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isParsing) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isParsing, onClose]);

  if (!isOpen) return null;

  const addFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    setErrorMsg(null);
    setPartialWarnings([]);
    const allowedExt = ['.pdf', '.docx', '.doc', '.txt', '.md'];
    const incoming = Array.from(fileList).filter((f) => {
      const lower = f.name.toLowerCase();
      return allowedExt.some((ext) => lower.endsWith(ext));
    });

    if (incoming.length === 0) {
      setErrorMsg('Supported formats: PDF, DOCX, DOC, TXT, or Markdown resumes.');
      return;
    }

    setSelectedFiles((prev) => {
      const existingNames = new Set(prev.map((p) => `${p.name}:${p.size}`));
      const deduped = incoming.filter((f) => !existingNames.has(`${f.name}:${f.size}`));
      return [...prev, ...deduped].slice(0, 10);
    });
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setPartialWarnings([]);

    if (mode === 'files' && selectedFiles.length === 0) {
      setErrorMsg('Select at least one PDF, DOCX, or TXT resume file to parse.');
      return;
    }
    if (mode === 'paste' && pastedText.trim().length < 20) {
      setErrorMsg('Paste at least a few lines of resume text to extract candidate details.');
      return;
    }

    setIsParsing(true);
    try {
      let response: Response;
      if (mode === 'files') {
        const formData = new FormData();
        selectedFiles.forEach((f) => formData.append('files', f));
        response = await fetch('/api/resumes/parse', {
          method: 'POST',
          body: formData,
        });
      } else {
        response = await fetch('/api/resumes/parse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: pastedText,
            label: pasteLabel.trim() || 'Pasted Resume',
          }),
        });
      }

      const data = (await response.json()) as ParseResumeBatchResponse & { error?: string };

      if (!response.ok) {
        throw new Error(data.error || 'Failed to parse resume.');
      }

      if (data.errors && data.errors.length > 0 && data.parsed.length > 0) {
        setPartialWarnings(data.errors);
      }

      if (data.parsed && data.parsed.length > 0) {
        onParsedSuccess(data.parsed);
        setSelectedFiles([]);
        setPastedText('');
        setPasteLabel('');
        if (!data.errors || data.errors.length === 0) {
          onClose();
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unexpected error while parsing resume.');
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
    >
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="upload-modal-title" className="text-lg font-semibold text-slate-900">
              Parse & Index Resumes
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Extract candidate contact info, categorized skills, education, and work history.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isParsing}
            aria-label="Close upload dialog"
            className="p-2 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100 transition-colors disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-6 pt-4">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-md">
            <button
              type="button"
              onClick={() => {
                setMode('files');
                setErrorMsg(null);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                mode === 'files'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Upload Documents (PDF, DOCX, TXT)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('paste');
                setErrorMsg(null);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                mode === 'paste'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Paste Text or Try Sample
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {partialWarnings.length > 0 && (
            <div className="p-3 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-md space-y-1">
              <div className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>Valid resumes were indexed, with warnings on the following files:</span>
              </div>
              {partialWarnings.map((w) => (
                <div key={w.fileName} className="text-xs pl-6">
                  {w.fileName}: {w.message}
                </div>
              ))}
            </div>
          )}

          {mode === 'files' ? (
            <div className="space-y-4">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  addFiles(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`border border-dashed rounded-md p-8 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-blue-600 bg-blue-50/50'
                    : 'border-slate-300 hover:border-slate-400 bg-slate-50/60'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.docx,.doc,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                  onChange={(e) => addFiles(e.target.files)}
                  className="hidden"
                />
                <Upload className="w-7 h-7 text-slate-400 mx-auto mb-2.5" />
                <p className="text-sm font-medium text-slate-900">
                  Drop resume files here or browse from computer
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Supports PDF, DOCX, DOC, and TXT up to 10 MB per file (max 10 files per batch)
                </p>
              </div>

              {selectedFiles.length > 0 && (
                <div className="border border-slate-200 rounded-md divide-y divide-slate-200 max-h-48 overflow-y-auto">
                  {selectedFiles.map((file, idx) => (
                    <div
                      key={`${file.name}-${file.size}`}
                      className="flex items-center justify-between px-3.5 py-2.5 text-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="truncate font-medium text-slate-800">{file.name}</span>
                        <span className="text-xs text-slate-400 font-mono tabular-nums shrink-0">
                          {formatBytes(file.size)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(idx)}
                        disabled={isParsing}
                        aria-label={`Remove ${file.name}`}
                        className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-medium text-slate-600">
                    Load a sample resume to test live extraction:
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {SAMPLE_RESUMES.map((sample) => (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => {
                          setPasteLabel(sample.label);
                          setPastedText(sample.text);
                          setErrorMsg(null);
                        }}
                        className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors whitespace-nowrap shrink-0"
                      >
                        {sample.title}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="paste-label" className="block text-xs font-medium text-slate-700 mb-1">
                  Source Label (optional)
                </label>
                <input
                  id="paste-label"
                  type="text"
                  value={pasteLabel}
                  onChange={(e) => setPasteLabel(e.target.value)}
                  placeholder="e.g., Candidate_Referral_Resume.txt"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label htmlFor="paste-text" className="block text-xs font-medium text-slate-700 mb-1">
                  Resume Content
                </label>
                <textarea
                  id="paste-text"
                  rows={8}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="Paste full resume text here..."
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isParsing}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isParsing}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {isParsing && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isParsing ? 'Extracting Fields...' : 'Extract & Store'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
