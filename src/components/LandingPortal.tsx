import { useState } from 'react';
import { ArrowRight, Building2, GraduationCap, Lock, ShieldCheck } from 'lucide-react';
import type { PortalView } from '../types';

interface LandingPortalProps {
  onSelectRole: (view: PortalView) => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/iiit_bhopal_campus_arch_1795802145099.jpg';

export function LandingPortal({ onSelectRole }: LandingPortalProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <main className="mx-auto max-w-7xl px-6 py-10 lg:py-14">
      <section aria-labelledby="portal-heading" className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-stone-500">
              Indian Institute of Information Technology, Bhopal
            </p>
            <h1
              id="portal-heading"
              className="mt-3 max-w-2xl font-display text-4xl leading-[1.12] font-semibold tracking-tight text-stone-900 [text-wrap:balance] sm:text-5xl"
            >
              Student Council Welfare &amp; Private Grievance Portal
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600">
              A confidential campus channel connecting IIIT Bhopal students directly with the
              elected Student Council. Every submission is kept strictly private and accessible
              only to verified Council members.
            </p>
          </div>

          <div className="mt-10">
            <h2 className="text-sm font-semibold tracking-wide uppercase text-stone-700">
              Who are you? Select your portal
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onSelectRole('student')}
                className="group flex cursor-pointer flex-col justify-between rounded-xl border border-stone-300 bg-white p-6 text-left transition-all duration-150 hover:border-[#1E3A8A] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#1E3A8A]/10 text-[#1E3A8A]">
                      <GraduationCap className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-stone-400 transition-transform duration-150 group-hover:translate-x-1 group-hover:text-[#1E3A8A]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold text-stone-900">
                    I am a Student
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    Submit your department, year, section, roll number, and report a concern
                    involving a senior privately to the Council.
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center text-xs font-semibold text-[#1E3A8A] whitespace-nowrap shrink-0">
                  Open Student Reporting Form
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSelectRole('council')}
                className="group flex cursor-pointer flex-col justify-between rounded-xl border border-stone-300 bg-[#F3EFE8] p-6 text-left transition-all duration-150 hover:border-stone-900 hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-stone-900 text-white">
                      <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-stone-500 transition-transform duration-150 group-hover:translate-x-1 group-hover:text-stone-900"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold text-stone-900">
                    Student Council Member
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    Sign in with your Student Council ID and password to inspect private junior
                    requests and record resolution actions.
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center text-xs font-semibold text-stone-900 whitespace-nowrap shrink-0">
                  Sign In to Council Inbox
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:col-span-5">
          <figure className="flex h-full flex-col">
            <div className="relative flex-1 overflow-hidden rounded-xl border border-stone-200 bg-stone-200 min-h-[280px]">
              {!imageError ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Academic courtyard at IIIT Bhopal in morning light"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover lg:h-full"
                />
              ) : (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-gradient-to-br from-stone-200 via-[#EBE6DF] to-stone-300 p-8 text-center">
                  <Building2 className="h-10 w-10 text-stone-600" aria-hidden="true" />
                  <p className="mt-3 font-display text-lg font-semibold text-stone-800">
                    IIIT Bhopal Campus
                  </p>
                  <p className="mt-1 text-xs text-stone-600">
                    Student Council Secretariat
                  </p>
                </div>
              )}
            </div>
            <figcaption className="mt-2.5 flex items-center justify-between text-xs text-stone-500">
              <span className="italic">Fig. 1 — Academic Courtyard, IIIT Bhopal</span>
              <span className="font-mono tabular-nums">Bhopal, M.P.</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section
        aria-label="Academic Project Information"
        className="mt-12 rounded-xl border border-stone-200 bg-white px-6 py-6"
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-stone-500">
              Academic Project Submission Details
            </p>
            <p className="mt-1 text-sm text-stone-600">
              Submitted for course evaluation at IIIT Bhopal
            </p>
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-stone-600">
            <Lock className="h-3.5 w-3.5 text-[#1E3A8A]" aria-hidden="true" />
            <span>Private Student-to-Council Routing</span>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-6 border-t border-stone-200 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs font-medium text-stone-500">Student Name</dt>
            <dd className="mt-1 text-base font-semibold text-stone-900">Akss Sachin Singh</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-stone-500">Scholar Number</dt>
            <dd className="mt-1 font-mono text-base font-semibold tabular-nums text-stone-900">
              26U020003
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-stone-500">Course</dt>
            <dd className="mt-1 font-mono text-base font-semibold text-[#1E3A8A]">
              FOCP (CSE-1003)
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-stone-500">Institution</dt>
            <dd className="mt-1 text-base font-semibold text-stone-900">IIIT Bhopal</dd>
          </div>
        </dl>
      </section>

      <section id="charter" aria-labelledby="charter-heading" className="mt-14 border-t border-stone-200 pt-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-stone-500">
              Confidentiality Protocol
            </p>
            <h2 id="charter-heading" className="mt-2 font-display text-2xl font-semibold text-stone-900">
              How Your Privacy Is Protected
            </h2>
          </div>
          <p className="text-xs text-stone-500">
            Zero public feeds · Authenticated Council access only
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="border-t border-stone-200 pt-5">
            <p className="font-mono text-xs font-semibold text-[#1E3A8A]">01.</p>
            <h3 className="mt-2 font-display text-lg font-semibold text-stone-900">
              Structured Student Reporting
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Juniors provide their department, year, class section, and roll number alongside the
              senior&apos;s name, branch, year, and detailed account of what occurred.
            </p>
          </div>

          <div className="border-t border-stone-200 pt-5">
            <p className="font-mono text-xs font-semibold text-[#1E3A8A]">02.</p>
            <h3 className="mt-2 font-display text-lg font-semibold text-stone-900">
              Private Server-Side Storage
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Submitted requests are never displayed on public pages or accessible to other
              students. A reference code is issued solely to the reporting student.
            </p>
          </div>

          <div className="border-t border-stone-200 pt-5">
            <p className="font-mono text-xs font-semibold text-[#1E3A8A]">03.</p>
            <h3 className="mt-2 font-display text-lg font-semibold text-stone-900">
              Authenticated Council Review
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Only authorized Student Council members signing in with their Council ID and
              password can view junior submissions, update case status, and record actions.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
