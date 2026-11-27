import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Inbox,
  KeyRound,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { CouncilAuthSession, GrievanceReport, ReportStatus } from '../types';

interface CouncilPortalProps {
  session: CouncilAuthSession | null;
  onSessionChange: (session: CouncilAuthSession | null) => void;
  onBackHome: () => void;
}

const STATUS_LABELS: Record<ReportStatus, string> = {
  pending: 'Pending Review',
  investigating: 'Under Investigation',
  resolved: 'Resolved',
};

const STATUS_TEXT_COLORS: Record<ReportStatus, string> = {
  pending: 'text-amber-700',
  investigating: 'text-[#1E3A8A]',
  resolved: 'text-emerald-700',
};

export function CouncilPortal({ session, onSessionChange, onBackHome }: CouncilPortalProps) {
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [isConfigured, setIsConfigured] = useState(true);

  const [councilIdInput, setCouncilIdInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const [reports, setReports] = useState<GrievanceReport[]>([]);
  const [isLoadingReports, setIsLoadingReports] = useState(false);
  const [reportsError, setReportsError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ReportStatus>('all');

  const [draftStatus, setDraftStatus] = useState<ReportStatus>('pending');
  const [draftNotes, setDraftNotes] = useState('');
  const [isSavingCase, setIsSavingCase] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function checkConfigStatus() {
      setIsCheckingStatus(true);
      try {
        const res = await fetch('/api/council/status');
        const data = await res.json();
        if (active) {
          setIsConfigured(Boolean(data.configured));
        }
      } catch {
        if (active) {
          setIsConfigured(true);
        }
      } finally {
        if (active) {
          setIsCheckingStatus(false);
        }
      }
    }
    checkConfigStatus();
    return () => {
      active = false;
    };
  }, []);

  const fetchReports = useCallback(async (token: string) => {
    setIsLoadingReports(true);
    setReportsError(null);
    try {
      const res = await fetch('/api/reports', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.status === 401) {
        onSessionChange(null);
        setAuthError('Your session has expired. Please sign in again.');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setReportsError(data.error || 'Failed to load junior submissions.');
        return;
      }
      const fetched: GrievanceReport[] = Array.isArray(data.reports) ? data.reports : [];
      setReports(fetched);
      if (fetched.length > 0) {
        setSelectedId((prev) =>
          prev && fetched.some((item) => item.id === prev) ? prev : fetched[0].id
        );
      } else {
        setSelectedId(null);
      }
    } catch {
      setReportsError('Unable to reach the server. Please refresh and try again.');
    } finally {
      setIsLoadingReports(false);
    }
  }, [onSessionChange]);

  useEffect(() => {
    if (session?.token) {
      fetchReports(session.token);
    }
  }, [session?.token, fetchReports]);

  const selectedReport = useMemo(
    () => reports.find((r) => r.id === selectedId) ?? null,
    [reports, selectedId]
  );

  useEffect(() => {
    if (selectedReport) {
      setDraftStatus(selectedReport.status);
      setDraftNotes(selectedReport.councilNotes || '');
      setSaveFeedback(null);
      setConfirmDeleteId(null);
    }
  }, [selectedReport]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        r.referenceCode.toLowerCase().includes(q) ||
        r.seniorName.toLowerCase().includes(q) ||
        r.seniorBranch.toLowerCase().includes(q) ||
        r.studentRollNumber.toLowerCase().includes(q) ||
        r.studentDepartment.toLowerCase().includes(q) ||
        r.studentName.toLowerCase().includes(q)
      );
    });
  }, [reports, searchQuery, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: reports.length,
      pending: reports.filter((r) => r.status === 'pending').length,
      investigating: reports.filter((r) => r.status === 'investigating').length,
      resolved: reports.filter((r) => r.status === 'resolved').length,
    };
  }, [reports]);

  async function handleLoginSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthError(null);

    if (!councilIdInput.trim() || !passwordInput) {
      setAuthError('Please enter your Student Council ID and password.');
      return;
    }

    setIsAuthenticating(true);
    try {
      const res = await fetch('/api/council/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          councilId: councilIdInput.trim(),
          password: passwordInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setPasswordInput('');
      onSessionChange({
        token: data.token,
        councilId: data.councilId,
        expiresAt: data.expiresAt,
      });
    } catch {
      setAuthError('Network error during sign-in. Please try again.');
    } finally {
      setIsAuthenticating(false);
    }
  }

  async function handleSetupSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthError(null);

    if (councilIdInput.trim().length < 3) {
      setAuthError('Student Council ID must be at least 3 characters.');
      return;
    }
    if (passwordInput.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }

    setIsAuthenticating(true);
    try {
      const res = await fetch('/api/council/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          councilId: councilIdInput.trim(),
          password: passwordInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Failed to initialize Council credentials.');
        if (res.status === 409) {
          setIsConfigured(true);
        }
        return;
      }
      setIsConfigured(true);
      setPasswordInput('');
      setConfirmPasswordInput('');
      onSessionChange({
        token: data.token,
        councilId: data.councilId,
        expiresAt: data.expiresAt,
      });
    } catch {
      setAuthError('Network error while saving credentials. Please try again.');
    } finally {
      setIsAuthenticating(false);
    }
  }

  async function handleSaveCaseUpdate() {
    if (!session || !selectedReport) {
      return;
    }
    setIsSavingCase(true);
    setSaveFeedback(null);
    setReportsError(null);
    try {
      const res = await fetch(`/api/reports/${selectedReport.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({
          status: draftStatus,
          councilNotes: draftNotes,
        }),
      });
      if (res.status === 401) {
        onSessionChange(null);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setReportsError(data.error || 'Failed to update case.');
        return;
      }
      const updated = data.report as GrievanceReport;
      setReports((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setSaveFeedback('Case updated and saved privately.');
    } catch {
      setReportsError('Network error while saving case update.');
    } finally {
      setIsSavingCase(false);
    }
  }

  async function handleDeleteReport(id: string) {
    if (!session) {
      return;
    }
    try {
      const res = await fetch(`/api/reports/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${session.token}`,
        },
      });
      if (res.status === 401) {
        onSessionChange(null);
        return;
      }
      if (!res.ok) {
        const data = await res.json();
        setReportsError(data.error || 'Could not delete report.');
        return;
      }
      setReports((prev) => {
        const next = prev.filter((r) => r.id !== id);
        setSelectedId(next.length > 0 ? next[0].id : null);
        return next;
      });
      setConfirmDeleteId(null);
    } catch {
      setReportsError('Network error while deleting report.');
    }
  }

  if (!session) {
    return (
      <main className="mx-auto max-w-xl px-6 py-12 lg:py-16">
        <button
          type="button"
          onClick={onBackHome}
          className="mb-6 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Role Selection
        </button>

        <div className="rounded-xl border border-stone-200 bg-white p-8">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-stone-900 text-white">
            {isConfigured ? (
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            ) : (
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            )}
          </div>

          <p className="mt-5 text-xs font-semibold tracking-widest uppercase text-stone-500">
            Restricted Council Access
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold text-stone-900">
            {isCheckingStatus
              ? 'Verifying Council Portal...'
              : isConfigured
                ? 'Student Council Member Sign In'
                : 'Initialize Student Council Credentials'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            {isConfigured
              ? 'Enter your Student Council ID and password to inspect private requests submitted by juniors.'
              : 'No Student Council credentials have been configured yet. Create your Student Council ID and password once to lock and protect the private inbox.'}
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
              <span>{authError}</span>
            </div>
          )}

          {!isCheckingStatus && (
            <form
              onSubmit={isConfigured ? handleLoginSubmit : handleSetupSubmit}
              className="mt-6 space-y-5"
              noValidate
            >
              <div>
                <label htmlFor="council-id" className="block text-sm font-medium text-stone-800">
                  Student Council ID
                </label>
                <input
                  id="council-id"
                  type="text"
                  required
                  autoComplete="username"
                  value={councilIdInput}
                  onChange={(e) => setCouncilIdInput(e.target.value)}
                  placeholder="e.g., SC-IIITB-01"
                  maxLength={64}
                  className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 font-mono text-sm text-stone-900 placeholder:font-sans placeholder:text-stone-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                />
              </div>

              <div>
                <label htmlFor="council-password" className="block text-sm font-medium text-stone-800">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="council-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={isConfigured ? 'current-password' : 'new-password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder={isConfigured ? 'Enter your council password' : 'Minimum 6 characters'}
                    maxLength={128}
                    className="block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-stone-500 hover:text-stone-800 focus-visible:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {!isConfigured && (
                <div>
                  <label htmlFor="council-confirm-password" className="block text-sm font-medium text-stone-800">
                    Confirm Password
                  </label>
                  <input
                    id="council-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Re-enter password"
                    maxLength={128}
                    className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={isAuthenticating}
                className="w-full cursor-pointer whitespace-nowrap rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2"
              >
                {isAuthenticating
                  ? 'Verifying...'
                  : isConfigured
                    ? 'Sign In to Council Inbox'
                    : 'Claim Council Access & Enter'}
              </button>
            </form>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-8 lg:py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <span>Student Council Workspace</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-medium text-stone-800">ID: {session.councilId}</span>
          </div>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-stone-900">
            Private Junior Grievance Inbox
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fetchReports(session.token)}
            disabled={isLoadingReports}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoadingReports ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => onSessionChange(null)}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 border-b border-stone-200 pb-6 sm:grid-cols-4">
        <div className="rounded-lg border border-stone-200 bg-white px-4 py-3.5">
          <dt className="text-xs font-medium text-stone-500">Total Requests</dt>
          <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-stone-900">
            {counts.total}
          </dd>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white px-4 py-3.5">
          <dt className="text-xs font-medium text-stone-500">Pending Review</dt>
          <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-amber-700">
            {counts.pending}
          </dd>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white px-4 py-3.5">
          <dt className="text-xs font-medium text-stone-500">Under Investigation</dt>
          <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1E3A8A]">
            {counts.investigating}
          </dd>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white px-4 py-3.5">
          <dt className="text-xs font-medium text-stone-500">Resolved</dt>
          <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700">
            {counts.resolved}
          </dd>
        </div>
      </dl>

      {reportsError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <span>{reportsError}</span>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by senior, roll no., branch, or ID..."
            aria-label="Search private requests"
            className="block w-full rounded-lg border border-stone-300 bg-white py-2 pr-3.5 pl-10 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-stone-200/70 p-1">
          {(['all', 'pending', 'investigating', 'resolved'] as const).map((statusKey) => (
            <button
              key={statusKey}
              type="button"
              onClick={() => setStatusFilter(statusKey)}
              className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === statusKey
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {statusKey === 'all' ? 'All' : STATUS_LABELS[statusKey]}
            </button>
          ))}
        </div>
      </div>

      {isLoadingReports && reports.length === 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-24 animate-pulse rounded-xl border border-stone-200 bg-white" />
            ))}
          </div>
          <div className="h-96 animate-pulse rounded-xl border border-stone-200 bg-white lg:col-span-7" />
        </div>
      ) : reports.length === 0 ? (
        <div className="mt-8 rounded-xl border border-stone-200 bg-white p-12 text-center">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-lg bg-stone-100 text-stone-600">
            <Inbox className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-xl font-semibold text-stone-900">
            No private student requests yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
            When a student submits a confidential concern via the Student Desk, it will appear
            here immediately for Student Council review.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white lg:col-span-5">
            <div className="border-b border-stone-200 px-4 py-3 text-xs font-semibold text-stone-600">
              Showing <span className="font-mono tabular-nums">{filteredReports.length}</span> of{' '}
              <span className="font-mono tabular-nums">{reports.length}</span> requests
            </div>

            {filteredReports.length === 0 ? (
              <div className="p-8 text-center text-sm text-stone-500">
                No requests match your current filter.
              </div>
            ) : (
              <ul className="divide-y divide-stone-200">
                {filteredReports.map((item) => {
                  const isSelected = item.id === selectedReport?.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={`block w-full cursor-pointer px-4 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1E3A8A] ${
                          isSelected ? 'bg-[#1E3A8A]/5' : 'hover:bg-stone-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold tabular-nums text-[#1E3A8A]">
                            {item.referenceCode}
                          </span>
                          <span className={`text-xs font-semibold ${STATUS_TEXT_COLORS[item.status]}`}>
                            {STATUS_LABELS[item.status]}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm font-semibold text-stone-900 truncate">
                          Against: {item.seniorName}
                        </p>
                        <p className="mt-1 text-xs text-stone-600 truncate">
                          {item.studentYear} · {item.studentDepartment} · Roll{' '}
                          <span className="font-mono tabular-nums">{item.studentRollNumber}</span>
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8 lg:col-span-7">
            {!selectedReport ? (
              <p className="py-12 text-center text-sm text-stone-500">
                Select a request from the list to inspect full details.
              </p>
            ) : (
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-stone-500">
                      <span className="font-mono font-semibold tabular-nums text-[#1E3A8A]">
                        {selectedReport.referenceCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {new Date(selectedReport.createdAt).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                    </div>
                    <h2 className="mt-1.5 font-display text-2xl font-semibold text-stone-900">
                      Report Regarding {selectedReport.seniorName}
                    </h2>
                  </div>

                  <span className={`text-xs font-semibold ${STATUS_TEXT_COLORS[selectedReport.status]}`}>
                    {STATUS_LABELS[selectedReport.status]}
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-6 border-b border-stone-200 pb-6 sm:grid-cols-2">
                  <div>
                    <h3 className="text-xs font-semibold tracking-wider uppercase text-stone-500">
                      Reporting Student (Junior)
                    </h3>
                    <dl className="mt-3 space-y-2 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-stone-500">Roll Number</dt>
                        <dd className="font-mono font-semibold tabular-nums text-stone-900">
                          {selectedReport.studentRollNumber}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-stone-500">Department</dt>
                        <dd className="text-right font-medium text-stone-900">
                          {selectedReport.studentDepartment}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-stone-500">Year &amp; Section</dt>
                        <dd className="font-medium text-stone-900">
                          {selectedReport.studentYear} · {selectedReport.studentSection}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-stone-500">Name</dt>
                        <dd className="font-medium text-stone-900">
                          {selectedReport.studentName || 'Withheld by student'}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold tracking-wider uppercase text-stone-500">
                      Reported Senior
                    </h3>
                    <dl className="mt-3 space-y-2 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-stone-500">Senior Name</dt>
                        <dd className="font-semibold text-stone-900">{selectedReport.seniorName}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-stone-500">Branch</dt>
                        <dd className="text-right font-medium text-stone-900">
                          {selectedReport.seniorBranch}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-stone-500">Senior Year</dt>
                        <dd className="font-medium text-stone-900">{selectedReport.seniorYear}</dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className="mt-6 border-b border-stone-200 pb-6">
                  <h3 className="text-xs font-semibold tracking-wider uppercase text-stone-500">
                    Incident Account (Private Message)
                  </h3>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-stone-800">
                    {selectedReport.incidentDescription}
                  </p>
                </div>

                <div className="mt-6 space-y-4">
                  <h3 className="text-xs font-semibold tracking-wider uppercase text-stone-500">
                    Council Review &amp; Action
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="case-status" className="block text-xs font-medium text-stone-700">
                        Case Status
                      </label>
                      <select
                        id="case-status"
                        value={draftStatus}
                        onChange={(e) => setDraftStatus(e.target.value as ReportStatus)}
                        className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                      >
                        <option value="pending">Pending Review</option>
                        <option value="investigating">Under Investigation</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="council-notes" className="block text-xs font-medium text-stone-700">
                      Private Council Remarks / Action Taken
                    </label>
                    <textarea
                      id="council-notes"
                      rows={3}
                      maxLength={2000}
                      value={draftNotes}
                      onChange={(e) => setDraftNotes(e.target.value)}
                      placeholder="Record meeting outcomes, disciplinary steps, or follow-up notes..."
                      className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                    />
                  </div>

                  {saveFeedback && (
                    <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>{saveFeedback}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleSaveCaseUpdate}
                      disabled={isSavingCase}
                      className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-[#1E3A8A] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#172D6E] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
                    >
                      {isSavingCase ? 'Saving...' : 'Save Council Update'}
                    </button>

                    {confirmDeleteId === selectedReport.id ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-red-700">Delete permanently?</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteReport(selectedReport.id)}
                          className="cursor-pointer whitespace-nowrap rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="cursor-pointer whitespace-nowrap rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(selectedReport.id)}
                        className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove Case
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
