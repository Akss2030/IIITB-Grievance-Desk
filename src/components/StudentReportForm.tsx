import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, Lock, Send } from 'lucide-react';
import type { GrievanceReportInput, SubmissionReceipt } from '../types';

interface StudentReportFormProps {
  onBackHome: () => void;
}

const DEPARTMENTS = [
  'Computer Science & Engineering (CSE)',
  'Information Technology (IT)',
  'Electronics & Communication Engineering (ECE)',
  'CSE (Artificial Intelligence & Machine Learning)',
  'CSE (Data Science)',
  'Other',
];

const STUDENT_YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
const SENIOR_YEARS = ['2nd Year', '3rd Year', '4th Year', 'Postgraduate / Alumni'];
const SECTIONS = ['Section A', 'Section B', 'Section C', 'Section D', 'Other'];

export function StudentReportForm({ onBackHome }: StudentReportFormProps) {
  const [studentDepartment, setStudentDepartment] = useState(DEPARTMENTS[0]);
  const [customDepartment, setCustomDepartment] = useState('');
  const [studentYear, setStudentYear] = useState('1st Year');
  const [studentSection, setStudentSection] = useState('Section A');
  const [customSection, setCustomSection] = useState('');
  const [studentRollNumber, setStudentRollNumber] = useState('');
  const [studentName, setStudentName] = useState('');

  const [seniorName, setSeniorName] = useState('');
  const [seniorBranch, setSeniorBranch] = useState(DEPARTMENTS[0]);
  const [customSeniorBranch, setCustomSeniorBranch] = useState('');
  const [seniorYear, setSeniorYear] = useState('2nd Year');
  const [incidentDescription, setIncidentDescription] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  function resetForm() {
    setStudentRollNumber('');
    setStudentName('');
    setSeniorName('');
    setIncidentDescription('');
    setErrorMessage(null);
    setReceipt(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);

    const resolvedDepartment =
      studentDepartment === 'Other' ? customDepartment.trim() : studentDepartment;
    const resolvedSection =
      studentSection === 'Other' ? customSection.trim() : studentSection;
    const resolvedSeniorBranch =
      seniorBranch === 'Other' ? customSeniorBranch.trim() : seniorBranch;

    if (!resolvedDepartment) {
      setErrorMessage('Please enter your department.');
      return;
    }
    if (!resolvedSection) {
      setErrorMessage('Please enter your class / section.');
      return;
    }
    if (!studentRollNumber.trim()) {
      setErrorMessage('Please enter your roll / scholar number.');
      return;
    }
    if (!seniorName.trim()) {
      setErrorMessage("Please enter the senior's name.");
      return;
    }
    if (!resolvedSeniorBranch) {
      setErrorMessage("Please enter the senior's branch.");
      return;
    }
    if (incidentDescription.trim().length < 10) {
      setErrorMessage('Please describe what happened in at least 10 characters.');
      return;
    }

    const payload: GrievanceReportInput = {
      studentDepartment: resolvedDepartment,
      studentYear,
      studentSection: resolvedSection,
      studentRollNumber: studentRollNumber.trim(),
      studentName: studentName.trim(),
      seniorName: seniorName.trim(),
      seniorBranch: resolvedSeniorBranch,
      seniorYear,
      incidentDescription: incidentDescription.trim(),
    };

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.error || 'Could not submit your request. Please try again.');
        return;
      }
      setReceipt(data as SubmissionReceipt);
    } catch {
      setErrorMessage('Network error while submitting your report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="rounded-xl border border-stone-200 bg-white p-8 sm:p-10">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>

          <p className="mt-5 text-xs font-semibold tracking-widest uppercase text-stone-500">
            Private Submission Confirmed
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-stone-900">
            Your report has been sent to the Student Council
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-stone-600">
            Your message is kept completely private. Only verified IIIT Bhopal Student Council
            members signed in with their Council ID and password can read this submission.
          </p>

          <dl className="mt-8 grid grid-cols-1 gap-5 border-y border-stone-200 py-6 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-stone-500">Private Reference Code</dt>
              <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#1E3A8A]">
                {receipt.referenceCode}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-stone-500">Submitted On</dt>
              <dd className="mt-1 font-mono text-sm tabular-nums text-stone-800">
                {new Date(receipt.createdAt).toLocaleString('en-IN', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-stone-500">Your Department &amp; Year</dt>
              <dd className="mt-1 text-sm font-medium text-stone-800">
                {receipt.studentDepartment} · {receipt.studentYear}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-stone-500">Reported Senior</dt>
              <dd className="mt-1 text-sm font-medium text-stone-800">{receipt.seniorName}</dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={resetForm}
              className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#172D6E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
            >
              Submit Another Request
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-800 transition-colors hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
            >
              Return to First Page
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10 lg:py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Role Selection
        </button>

        <div className="inline-flex items-center gap-2 text-xs font-medium text-stone-600">
          <Lock className="h-3.5 w-3.5 text-[#1E3A8A]" aria-hidden="true" />
          <span>Confidential · Visible only to Student Council</span>
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-10">
        <div className="border-b border-stone-200 pb-6">
          <p className="text-xs font-semibold tracking-widest uppercase text-stone-500">
            Student Grievance Desk
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-stone-900">
            Submit a Private Report to the Student Council
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">
            Fill in your academic details and information regarding the senior involved. Once
            submitted, your message is private and reviewed strictly by the Student Council.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-10" noValidate>
          <section aria-labelledby="student-details-heading">
            <div className="flex items-baseline justify-between border-b border-stone-200 pb-3">
              <h2 id="student-details-heading" className="font-display text-xl font-semibold text-stone-900">
                01. Your Details (Student)
              </h2>
              <span className="text-xs text-stone-500">Fields marked * are required</span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="student-department" className="block text-sm font-medium text-stone-800">
                  Department / Branch <span className="text-red-600">*</span>
                </label>
                <select
                  id="student-department"
                  value={studentDepartment}
                  onChange={(e) => setStudentDepartment(e.target.value)}
                  className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {studentDepartment === 'Other' && (
                  <input
                    type="text"
                    value={customDepartment}
                    onChange={(e) => setCustomDepartment(e.target.value)}
                    placeholder="Enter your department name"
                    maxLength={80}
                    className="mt-2 block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                  />
                )}
              </div>

              <div>
                <label htmlFor="student-year" className="block text-sm font-medium text-stone-800">
                  Which Year Are You In? <span className="text-red-600">*</span>
                </label>
                <select
                  id="student-year"
                  value={studentYear}
                  onChange={(e) => setStudentYear(e.target.value)}
                  className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                >
                  {STUDENT_YEARS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="student-section" className="block text-sm font-medium text-stone-800">
                  Class / Section <span className="text-red-600">*</span>
                </label>
                <select
                  id="student-section"
                  value={studentSection}
                  onChange={(e) => setStudentSection(e.target.value)}
                  className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                >
                  {SECTIONS.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec}
                    </option>
                  ))}
                </select>
                {studentSection === 'Other' && (
                  <input
                    type="text"
                    value={customSection}
                    onChange={(e) => setCustomSection(e.target.value)}
                    placeholder="e.g., Batch E / Lab Group 2"
                    maxLength={40}
                    className="mt-2 block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                  />
                )}
              </div>

              <div>
                <label htmlFor="student-roll" className="block text-sm font-medium text-stone-800">
                  Roll / Scholar Number <span className="text-red-600">*</span>
                </label>
                <input
                  id="student-roll"
                  type="text"
                  required
                  value={studentRollNumber}
                  onChange={(e) => setStudentRollNumber(e.target.value)}
                  placeholder="e.g., 26U020003"
                  maxLength={40}
                  className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 font-mono text-sm text-stone-900 placeholder:font-sans placeholder:text-stone-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="student-name" className="block text-sm font-medium text-stone-800">
                  Your Name <span className="text-xs font-normal text-stone-500">(Optional — leave blank if you prefer not to share)</span>
                </label>
                <input
                  id="student-name"
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Optional full name"
                  maxLength={80}
                  className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                />
              </div>
            </div>
          </section>

          <section aria-labelledby="senior-details-heading">
            <div className="border-b border-stone-200 pb-3">
              <h2 id="senior-details-heading" className="font-display text-xl font-semibold text-stone-900">
                02. Senior &amp; Incident Details
              </h2>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="senior-name" className="block text-sm font-medium text-stone-800">
                  Senior&apos;s Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="senior-name"
                  type="text"
                  required
                  value={seniorName}
                  onChange={(e) => setSeniorName(e.target.value)}
                  placeholder="Full name of the senior"
                  maxLength={80}
                  className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                />
              </div>

              <div>
                <label htmlFor="senior-branch" className="block text-sm font-medium text-stone-800">
                  Senior&apos;s Branch / Department <span className="text-red-600">*</span>
                </label>
                <select
                  id="senior-branch"
                  value={seniorBranch}
                  onChange={(e) => setSeniorBranch(e.target.value)}
                  className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {seniorBranch === 'Other' && (
                  <input
                    type="text"
                    value={customSeniorBranch}
                    onChange={(e) => setCustomSeniorBranch(e.target.value)}
                    placeholder="Enter senior's branch"
                    maxLength={80}
                    className="mt-2 block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                  />
                )}
              </div>

              <div>
                <label htmlFor="senior-year" className="block text-sm font-medium text-stone-800">
                  Which Year Is the Senior In? <span className="text-red-600">*</span>
                </label>
                <select
                  id="senior-year"
                  value={seniorYear}
                  onChange={(e) => setSeniorYear(e.target.value)}
                  className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                >
                  {SENIOR_YEARS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-baseline justify-between">
                  <label htmlFor="incident-description" className="block text-sm font-medium text-stone-800">
                    What Happened? (What he/she did to you) <span className="text-red-600">*</span>
                  </label>
                  <span className="font-mono text-xs tabular-nums text-stone-400">
                    {incidentDescription.length}/3000
                  </span>
                </div>
                <textarea
                  id="incident-description"
                  required
                  rows={5}
                  maxLength={3000}
                  value={incidentDescription}
                  onChange={(e) => setIncidentDescription(e.target.value)}
                  placeholder="Describe clearly what happened, including date, location (hostel/academic block), and any details that can help the Student Council take action..."
                  className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3.5 py-3 text-sm leading-relaxed text-stone-900 placeholder:text-stone-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
                />
              </div>
            </div>
          </section>

          <div className="flex flex-col-reverse items-start justify-between gap-4 border-t border-stone-200 pt-6 sm:flex-row sm:items-center">
            <p className="text-xs text-stone-500">
              Upon submission, this report is locked to the private Student Council inbox.
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#1E3A8A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#172D6E] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {isSubmitting ? 'Submitting Report...' : 'Submit Private Report'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
