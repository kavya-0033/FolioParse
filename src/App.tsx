import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronRight,
  Download,
  FileUp,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CandidateInspector } from './components/CandidateInspector.tsx';
import { UploadResumeModal } from './components/UploadResumeModal.tsx';
import type {
  CandidateFacets,
  CandidateQueryResponse,
  CandidateRecord,
  CandidateStatus,
} from './types/candidate.ts';

type SortOption = 'newest' | 'experience_desc' | 'experience_asc' | 'name_asc';

const STATUS_FILTERS: Array<'All' | CandidateStatus> = [
  'All',
  'New',
  'Reviewed',
  'Shortlisted',
  'Archived',
];

const EXP_PRESETS = [
  { label: 'Any', value: 0 },
  { label: '2+ yrs', value: 2 },
  { label: '5+ yrs', value: 5 },
  { label: '8+ yrs', value: 8 },
];

function statusStyle(status: CandidateStatus): string {
  switch (status) {
    case 'Shortlisted':
      return 'text-emerald-700 font-semibold';
    case 'New':
      return 'text-blue-700 font-semibold';
    case 'Reviewed':
      return 'text-slate-700 font-medium';
    case 'Archived':
      return 'text-slate-400 font-normal';
  }
}

export default function App() {
  const [candidates, setCandidates] = useState<CandidateRecord[]>([]);
  const [facets, setFacets] = useState<CandidateFacets>({
    totalCount: 0,
    domains: [],
    educationLevels: [],
    topSkills: [],
    statusCounts: { New: 0, Reviewed: 0, Shortlisted: 0, Archived: 0 },
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Filters & search
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | CandidateStatus>('All');
  const [domainFilter, setDomainFilter] = useState<string>('All');
  const [educationFilter, setEducationFilter] = useState<string>('All');
  const [minExp, setMinExp] = useState<number>(0);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  // UI overlays
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 180);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const buildFilterQueryString = useCallback(() => {
    const params = new URLSearchParams();
    if (debouncedQuery) params.set('q', debouncedQuery);
    if (statusFilter !== 'All') params.set('status', statusFilter);
    if (domainFilter !== 'All') params.set('domain', domainFilter);
    if (educationFilter !== 'All') params.set('education', educationFilter);
    if (minExp > 0) params.set('minExp', String(minExp));
    if (selectedSkills.length > 0) params.set('skills', selectedSkills.join(','));
    if (sortBy !== 'newest') params.set('sortBy', sortBy);
    return params.toString();
  }, [debouncedQuery, statusFilter, domainFilter, educationFilter, minExp, selectedSkills, sortBy]);

  const fetchCandidates = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const qs = buildFilterQueryString();
      const res = await fetch(`/api/candidates${qs ? `?${qs}` : ''}`);
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || 'Failed to load candidates.');
      }
      const data = (await res.json()) as CandidateQueryResponse;
      setCandidates(data.candidates);
      setFacets(data.facets);
      setSelectedId((prev) => {
        if (prev && data.candidates.some((c) => c.id === prev)) return prev;
        return null;
      });
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to reach candidate database.');
    } finally {
      setIsLoading(false);
    }
  }, [buildFilterQueryString]);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  const selectedCandidate = useMemo(
    () => candidates.find((c) => c.id === selectedId) ?? null,
    [candidates, selectedId]
  );

  const avgExperience = useMemo(() => {
    if (candidates.length === 0) return '0.0';
    const sum = candidates.reduce((acc, c) => acc + c.yearsOfExperience, 0);
    return (sum / candidates.length).toFixed(1);
  }, [candidates]);

  const hasActiveFilters =
    debouncedQuery !== '' ||
    statusFilter !== 'All' ||
    domainFilter !== 'All' ||
    educationFilter !== 'All' ||
    minExp > 0 ||
    selectedSkills.length > 0;

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedQuery('');
    setStatusFilter('All');
    setDomainFilter('All');
    setEducationFilter('All');
    setMinExp(0);
    setSelectedSkills([]);
  };

  const toggleSkillFilter = (skill: string) => {
    setSelectedSkills((prev) => {
      const exists = prev.some((s) => s.toLowerCase() === skill.toLowerCase());
      if (exists) {
        return prev.filter((s) => s.toLowerCase() !== skill.toLowerCase());
      }
      return [...prev, skill];
    });
  };

  const handleUpdateCandidate = async (id: string, patch: Partial<CandidateRecord>) => {
    const res = await fetch(`/api/candidates/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to update candidate.');
    }
    await fetchCandidates();
  };

  const handleDeleteCandidate = async (id: string) => {
    const res = await fetch(`/api/candidates/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to delete candidate.');
    }
    if (selectedId === id) {
      setSelectedId(null);
    }
    await fetchCandidates();
  };

  const handleParsedSuccess = async (records: CandidateRecord[]) => {
    await fetchCandidates();
    if (records.length > 0) {
      setSelectedId(records[0].id);
    }
  };

  const handleExportCsv = () => {
    const qs = buildFilterQueryString();
    const url = `/api/candidates/export?format=csv${qs ? `&${qs}` : ''}`;
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'candidates_export.csv';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 h-14 flex items-center border-b border-slate-200">
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          FolioParse
        </span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
        {/* Pipeline Status */}
        <section>
          <div className="px-2 mb-2 text-xs font-semibold text-slate-500">Pipeline Status</div>
          <nav className="space-y-0.5" aria-label="Pipeline status filter">
            {STATUS_FILTERS.map((st) => {
              const count =
                st === 'All' ? facets.totalCount : facets.statusCounts[st] ?? 0;
              const isActive = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 text-sm rounded-md transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-800 font-medium'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">{st === 'All' ? 'All Candidates' : st}</span>
                  <span className="text-xs font-mono tabular-nums text-slate-500">{count}</span>
                </button>
              );
            })}
          </nav>
        </section>

        {/* Minimum Experience */}
        <section className="pt-4 border-t border-slate-200">
          <div className="px-2 mb-2 text-xs font-semibold text-slate-500">
            Minimum Experience
          </div>
          <div className="grid grid-cols-2 gap-1.5 px-1">
            {EXP_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => setMinExp(preset.value)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap ${
                  minExp === preset.value
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </section>

        {/* Education Filter */}
        <section className="pt-4 border-t border-slate-200">
          <div className="px-2 mb-2 text-xs font-semibold text-slate-500">
            Education Level
          </div>
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => setEducationFilter('All')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-md transition-colors ${
                educationFilter === 'All'
                  ? 'bg-slate-100 text-slate-900 font-medium'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>Any Degree</span>
              <span className="font-mono tabular-nums text-slate-400">{facets.totalCount}</span>
            </button>
            {facets.educationLevels.map((edu) => (
              <button
                key={edu.value}
                type="button"
                onClick={() => setEducationFilter(edu.value)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-md transition-colors ${
                  educationFilter === edu.value
                    ? 'bg-blue-50 text-blue-800 font-medium'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span className="truncate">{edu.value}</span>
                <span className="font-mono tabular-nums text-slate-400">{edu.count}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Primary Domain */}
        {facets.domains.length > 0 && (
          <section className="pt-4 border-t border-slate-200">
            <div className="px-2 mb-2 text-xs font-semibold text-slate-500">
              Role Domain
            </div>
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => setDomainFilter('All')}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-md transition-colors ${
                  domainFilter === 'All'
                    ? 'bg-slate-100 text-slate-900 font-medium'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>All Domains</span>
              </button>
              {facets.domains.map((dom) => (
                <button
                  key={dom.value}
                  type="button"
                  onClick={() => setDomainFilter(dom.value)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-md transition-colors ${
                    domainFilter === dom.value
                      ? 'bg-blue-50 text-blue-800 font-medium'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">{dom.value}</span>
                  <span className="font-mono tabular-nums text-slate-400">{dom.count}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Top Skills Multi-Select */}
        {facets.topSkills.length > 0 && (
          <section className="pt-4 border-t border-slate-200">
            <div className="px-2 mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Skill Filter</span>
              {selectedSkills.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedSkills([])}
                  className="text-xs text-blue-700 hover:underline"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 px-1">
              {facets.topSkills.slice(0, 14).map((skill) => {
                const active = selectedSkills.some(
                  (s) => s.toLowerCase() === skill.value.toLowerCase()
                );
                return (
                  <button
                    key={skill.value}
                    type="button"
                    onClick={() => toggleSkillFilter(skill.value)}
                    className={`inline-flex items-center gap-1.5 px-2 py-1 text-xs rounded border transition-colors ${
                      active
                        ? 'bg-blue-700 text-white border-blue-700 font-medium'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span>{skill.value}</span>
                    <span
                      className={`font-mono tabular-nums text-[11px] ${
                        active ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {skill.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {hasActiveFilters && (
        <div className="p-4 border-t border-slate-200">
          <button
            type="button"
            onClick={resetFilters}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Filters</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="h-screen flex bg-slate-50 text-slate-900 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-slate-200 h-full">
        {sidebarContent}
      </aside>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] bg-white border-r border-slate-200 h-full">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              aria-label="Close filters"
              className="absolute top-3.5 right-3 p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Bar */}
        <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0 text-sm">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              aria-label="Open filters"
              className="lg:hidden p-2 -ml-1 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100"
            >
              <Filter className="w-4 h-4" />
            </button>
            <span className="lg:hidden font-display font-bold text-slate-900 whitespace-nowrap shrink-0">
              FolioParse
            </span>
            <span className="hidden lg:inline text-slate-500">Repository</span>
            <ChevronRight className="hidden lg:inline w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="hidden lg:inline font-medium text-slate-900 whitespace-nowrap">
              Candidates
            </span>
            {selectedCandidate && (
              <>
                <ChevronRight className="hidden xl:inline w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="hidden xl:inline text-slate-600 truncate max-w-[220px]">
                  {selectedCandidate.fullName}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={candidates.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setIsUploadOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <FileUp className="w-3.5 h-3.5" />
              <span>Upload Resumes</span>
            </button>
          </div>
        </header>

        {/* Workspace Split */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Candidate Index Area */}
          <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {/* Summary Strip */}
            <div className="bg-white border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-slate-200 shrink-0">
              <div className="px-5 py-3">
                <div className="text-xs text-slate-500">Matching Candidates</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                  {candidates.length}
                  <span className="text-xs font-normal text-slate-400 ml-1">
                    / {facets.totalCount}
                  </span>
                </div>
              </div>
              <div className="px-5 py-3">
                <div className="text-xs text-slate-500">Shortlisted</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-emerald-700 mt-0.5">
                  {facets.statusCounts.Shortlisted}
                </div>
              </div>
              <div className="px-5 py-3">
                <div className="text-xs text-slate-500">Indexed Skills</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                  {facets.topSkills.length}
                  {facets.topSkills.length >= 20 ? '+' : ''}
                </div>
              </div>
              <div className="px-5 py-3">
                <div className="text-xs text-slate-500">Avg. Experience</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                  {avgExperience} <span className="text-xs font-sans font-normal text-slate-500">yrs</span>
                </div>
              </div>
            </div>

            {/* Search & Sort Toolbar */}
            <div className="px-4 sm:px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
              <div className="relative flex-1 max-w-xl">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search candidates, skills (e.g. Python, PostgreSQL), universities, or companies..."
                  className="w-full pl-9 pr-8 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
                <label htmlFor="sort-select" className="sr-only">
                  Sort candidates
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-700 focus:outline-none focus:border-blue-600"
                >
                  <option value="newest">Newest Parsed</option>
                  <option value="experience_desc">Experience: High to Low</option>
                  <option value="experience_asc">Experience: Low to High</option>
                  <option value="name_asc">Name: A to Z</option>
                </select>
              </div>
            </div>

            {/* Active Filter Bar */}
            {selectedSkills.length > 0 && (
              <div className="px-4 sm:px-6 py-2 bg-white border-b border-slate-200 flex items-center gap-2 flex-wrap text-xs shrink-0">
                <span className="text-slate-500">Required skills:</span>
                {selectedSkills.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkillFilter(skill)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-800 border border-blue-200 rounded hover:bg-blue-100 transition-colors"
                  >
                    <span>{skill}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
              </div>
            )}

            {/* Table Viewport */}
            <div className="flex-1 overflow-auto bg-white">
              {loadError ? (
                <div className="p-8 text-center space-y-3">
                  <p className="text-sm text-red-700 font-medium">{loadError}</p>
                  <button
                    type="button"
                    onClick={fetchCandidates}
                    className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800"
                  >
                    Retry
                  </button>
                </div>
              ) : isLoading && candidates.length === 0 ? (
                <div className="divide-y divide-slate-200">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="px-6 py-4 flex items-center justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="h-4 w-44 bg-slate-200 rounded animate-pulse" />
                        <div className="h-3 w-72 bg-slate-100 rounded animate-pulse" />
                      </div>
                      <div className="h-4 w-16 bg-slate-100 rounded animate-pulse" />
                    </div>
                  ))}
                </div>
              ) : candidates.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-10 text-center">
                  <div className="max-w-md space-y-3">
                    <h3 className="text-base font-semibold text-slate-900">
                      {hasActiveFilters
                        ? 'No candidates match your active filters'
                        : 'No resumes indexed yet'}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {hasActiveFilters
                        ? 'Broaden your search terms, remove a skill constraint, or reset filters to view all indexed profiles.'
                        : 'Upload PDF, DOCX, or TXT resumes to automatically extract candidate contact info, skills, work history, and education.'}
                    </p>
                    <div className="pt-2 flex items-center justify-center gap-3">
                      {hasActiveFilters ? (
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
                        >
                          Reset Filters
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setIsUploadOpen(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md"
                      >
                        <FileUp className="w-3.5 h-3.5" />
                        <span>Upload Resumes</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 z-10">
                    <tr>
                      <th className="py-2.5 pl-6 pr-3">Candidate</th>
                      <th className="py-2.5 px-3 hidden md:table-cell">Domain</th>
                      <th className="py-2.5 px-3 hidden sm:table-cell">Top Extracted Skills</th>
                      <th className="py-2.5 px-3 hidden xl:table-cell">Education</th>
                      <th className="py-2.5 px-3 text-right">Exp.</th>
                      <th className="py-2.5 pl-3 pr-6 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {candidates.map((cand) => {
                      const isSelected = cand.id === selectedId;
                      const primaryEdu = cand.education[0];
                      const eduText = primaryEdu
                        ? `${[primaryEdu.degree, primaryEdu.field].filter(Boolean).join(' ')}${
                            primaryEdu.institution ? ` · ${primaryEdu.institution}` : ''
                          }`
                        : cand.highestEducation;
                      const topSkills = cand.skills.slice(0, 4);
                      const remainingCount = Math.max(0, cand.skills.length - topSkills.length);

                      return (
                        <tr
                          key={cand.id}
                          onClick={() => setSelectedId(cand.id)}
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedId(cand.id);
                            }
                          }}
                          className={`cursor-pointer transition-colors focus:outline-none focus-visible:bg-blue-50/70 ${
                            isSelected ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="py-3 pl-6 pr-3 align-top">
                            <div className="font-semibold text-slate-900">{cand.fullName}</div>
                            <div className="text-xs text-slate-500 mt-0.5 truncate max-w-[260px]">
                              {cand.currentTitle}
                              {cand.location ? ` · ${cand.location}` : ''}
                            </div>
                          </td>
                          <td className="py-3 px-3 align-top hidden md:table-cell text-xs text-slate-700 whitespace-nowrap">
                            {cand.primaryDomain}
                          </td>
                          <td className="py-3 px-3 align-top hidden sm:table-cell text-xs text-slate-600 max-w-[280px]">
                            <span className="line-clamp-2">
                              {topSkills.join(' · ')}
                              {remainingCount > 0 && (
                                <span className="text-slate-400 font-mono ml-1">
                                  +{remainingCount}
                                </span>
                              )}
                            </span>
                          </td>
                          <td className="py-3 px-3 align-top hidden xl:table-cell text-xs text-slate-600 max-w-[220px]">
                            <span className="line-clamp-2">{eduText}</span>
                          </td>
                          <td className="py-3 px-3 align-top text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                            {cand.yearsOfExperience.toFixed(1)} yrs
                          </td>
                          <td className="py-3 pl-3 pr-6 align-top text-right text-xs whitespace-nowrap">
                            <span className={statusStyle(cand.status)}>{cand.status}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </main>

          {/* Right Candidate Inspector */}
          {selectedCandidate && (
            <div className="fixed inset-0 z-30 xl:static xl:z-auto flex justify-end bg-slate-900/30 xl:bg-transparent">
              <CandidateInspector
                candidate={selectedCandidate}
                onClose={() => setSelectedId(null)}
                onUpdate={handleUpdateCandidate}
                onDelete={handleDeleteCandidate}
                onSkillClick={(skill) => {
                  if (!selectedSkills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
                    setSelectedSkills((prev) => [...prev, skill]);
                  }
                }}
              />
            </div>
          )}
        </div>
      </div>

      <UploadResumeModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onParsedSuccess={handleParsedSuccess}
      />
    </div>
  );
}
