'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LevelBadge } from '@/components/ui/LevelBadge';
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  PulseIcon,
  StethoscopeIcon,
} from '@/components/ui/Icons';
import { LEVEL_TARGETS, type Level } from '@/lib/types';

interface SignupErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TRIAGE_PREVIEW: Array<{ level: Level; note: string }> = [
  { level: 1, note: 'Immediate bypass — life-threatening' },
  { level: 2, note: '10m target wait — high clinical urgency' },
  { level: 3, note: '30m target wait — prompt care needed' },
  { level: 4, note: '60m target wait — protected from starvation' },
];

export default function SignupPage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<SignupErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate(): SignupErrors {
    const errors: SignupErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      errors.name = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      errors.name = 'Enter at least 2 characters for your name.';
    } else if (trimmedName.length > 80) {
      errors.name = 'Name must be 80 characters or fewer.';
    }

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address (e.g. nurse@clinic.org).';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (!acceptedTerms) {
      errors.terms = 'Please accept the clinic usage terms to continue.';
    }

    return errors;
  }

  function clearFieldError(field: keyof SignupErrors) {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (serverError) setServerError(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);
    setSuccessMessage(null);

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          typeof data?.error === 'string' && data.error.trim()
            ? data.error
            : 'Unable to create your account. Please try again.',
        );
      }

      const createdName =
        typeof data?.user?.name === 'string' && data.user.name.trim()
          ? data.user.name.trim()
          : name.trim();

      setSuccessMessage(
        `Account created for ${createdName}! Redirecting to your clinic workspace…`,
      );

      window.setTimeout(() => {
        router.push('/reception');
        router.refresh();
      }, 600);
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'Unable to create your account right now. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const passwordLongEnough = password.length >= 8;

  return (
    <main className="relative min-h-[calc(100vh-120px)] overflow-x-hidden bg-[var(--bg-canvas)] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Subtle Clinical Daylight radial accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(15,118,110,0.08),transparent_52%),radial-gradient(circle_at_bottom_left,rgba(14,116,144,0.06),transparent_48%)]"
      />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        {/* Left Clinical Storytelling Panel (below form on mobile, left on desktop) */}
        <section
          aria-label="About TriageQ"
          className="order-2 space-y-6 lg:order-1"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50/90 px-3.5 py-1.5 text-xs font-semibold text-teal-800 backdrop-blur-sm">
            <PulseIcon className="h-3.5 w-3.5 text-teal-700" />
            <span>TriageQ · Fair Single-Doctor Queue</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl font-extrabold tracking-[-0.025em] text-slate-900 sm:text-4xl">
              Every Patient Matters.
            </h1>
            <p className="max-w-xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
              Join your clinic team on TriageQ. Check in walk-in patients, monitor
              live waiting-room urgency ratios, and make every consultation call
              transparent and fair.
            </p>
          </div>

          <div className="rounded-2xl border border-[#DCE5E8] bg-white/85 p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)] backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-[#DCE5E8] pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
                  <StethoscopeIcon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Clinical Priority Levels
                  </p>
                  <p className="text-xs text-slate-500">
                    Automatic triage assignment with wait-time protection
                  </p>
                </div>
              </div>
              <span className="hidden rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] font-semibold text-slate-600 sm:inline-block">
                L1 → L4
              </span>
            </div>

            <ul className="mt-4 space-y-2.5">
              {TRIAGE_PREVIEW.map((item) => {
                const target = LEVEL_TARGETS[item.level];
                return (
                  <li
                    key={item.level}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DCE5E8] bg-[var(--bg-canvas)]/70 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <LevelBadge level={item.level} />
                      <span className="text-xs font-medium text-slate-700">
                        {item.note}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-slate-600">
                      <ClockIcon className="h-3.5 w-3.5 text-slate-400" />
                      {target === 0 ? '0m' : `${target}m`}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Right Signup Card (first on mobile, right on desktop) */}
        <section className="order-1 lg:order-2">
          <Card className="animate-tq-enter border-[#DCE5E8] bg-white/95 p-6 shadow-[0_12px_36px_rgba(15,23,42,0.06)] backdrop-blur-md sm:p-8">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
                <PulseIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-base font-extrabold tracking-tight text-slate-900">
                  Triage<span className="text-teal-700">Q</span>
                </p>
                <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Staff Onboarding
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Create Your Account
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Get started with smarter patient queue management.
              </p>
            </div>

            {serverError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs font-medium text-red-800"
              >
                <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                <span>{serverError}</span>
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-3 text-xs font-semibold text-teal-900"
              >
                <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              {/* Full name */}
              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Full name
                </label>
                <div className="relative mt-1.5">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <input
                    id="signup-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearFieldError('name');
                    }}
                    placeholder="e.g. Pavitra Sharma"
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? 'signup-name-error' : undefined}
                    className={`w-full rounded-xl border bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                      fieldErrors.name
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-[#DCE5E8] hover:border-[#C2D1D6] focus:border-teal-600 focus:ring-teal-600/20'
                    }`}
                  />
                </div>
                {fieldErrors.name && (
                  <p
                    id="signup-name-error"
                    className="mt-1.5 text-xs font-medium text-red-700"
                  >
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              {/* Email address */}
              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Email address
                </label>
                <div className="relative mt-1.5">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <rect width="20" height="16" x="2" y="4" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </span>
                  <input
                    id="signup-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError('email');
                    }}
                    placeholder="pavitra@triageq.clinic"
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'signup-email-error' : undefined}
                    className={`w-full rounded-xl border bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                      fieldErrors.email
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-[#DCE5E8] hover:border-[#C2D1D6] focus:border-teal-600 focus:ring-teal-600/20'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p
                    id="signup-email-error"
                    className="mt-1.5 text-xs font-medium text-red-700"
                  >
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              {/* Password with visible show/hide toggle */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="signup-password"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Password
                  </label>
                  <span
                    className={`font-mono text-[11px] font-medium ${
                      password.length === 0
                        ? 'text-slate-400'
                        : passwordLongEnough
                          ? 'text-teal-700'
                          : 'text-amber-700'
                    }`}
                  >
                    {password.length === 0
                      ? 'Min 8 characters'
                      : passwordLongEnough
                        ? '8+ characters met'
                        : `${8 - password.length} more needed`}
                  </span>
                </div>
                <div className="relative mt-1.5">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <input
                    id="signup-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearFieldError('password');
                    }}
                    placeholder="Create a password (8+ characters)"
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={
                      fieldErrors.password ? 'signup-password-error' : undefined
                    }
                    className={`w-full rounded-xl border bg-white py-2.5 pr-20 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                      fieldErrors.password
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-[#DCE5E8] hover:border-[#C2D1D6] focus:border-teal-600 focus:ring-teal-600/20'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute inset-y-1.5 right-1.5 inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                  >
                    {showPassword ? (
                      <>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          className="h-3.5 w-3.5"
                        >
                          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                          <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                          <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                          <line x1="2" x2="22" y1="2" y2="22" />
                        </svg>
                        <span>Hide</span>
                      </>
                    ) : (
                      <>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          className="h-3.5 w-3.5"
                        >
                          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                        <span>Show</span>
                      </>
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p
                    id="signup-password-error"
                    className="mt-1.5 text-xs font-medium text-red-700"
                  >
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              {/* Confirm password with visible show/hide toggle */}
              <div>
                <label
                  htmlFor="signup-confirm-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Confirm password
                </label>
                <div className="relative mt-1.5">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                  </span>
                  <input
                    id="signup-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      clearFieldError('confirmPassword');
                    }}
                    placeholder="Re-enter your password"
                    aria-invalid={Boolean(fieldErrors.confirmPassword)}
                    aria-describedby={
                      fieldErrors.confirmPassword
                        ? 'signup-confirm-password-error'
                        : undefined
                    }
                    className={`w-full rounded-xl border bg-white py-2.5 pr-20 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                      fieldErrors.confirmPassword
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-[#DCE5E8] hover:border-[#C2D1D6] focus:border-teal-600 focus:ring-teal-600/20'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                    aria-pressed={showConfirmPassword}
                    className="absolute inset-y-1.5 right-1.5 inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                  >
                    {showConfirmPassword ? (
                      <>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          className="h-3.5 w-3.5"
                        >
                          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                          <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                          <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                          <line x1="2" x2="22" y1="2" y2="22" />
                        </svg>
                        <span>Hide</span>
                      </>
                    ) : (
                      <>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          className="h-3.5 w-3.5"
                        >
                          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                        <span>Show</span>
                      </>
                    )}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p
                    id="signup-confirm-password-error"
                    className="mt-1.5 text-xs font-medium text-red-700"
                  >
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Terms & conditions */}
              <div>
                <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-slate-600 select-none">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => {
                      setAcceptedTerms(e.target.checked);
                      clearFieldError('terms');
                    }}
                    aria-invalid={Boolean(fieldErrors.terms)}
                    aria-describedby={fieldErrors.terms ? 'signup-terms-error' : undefined}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#C2D1D6] text-teal-700 accent-teal-700 focus:ring-2 focus:ring-teal-600/30"
                  />
                  <span>
                    I acknowledge TriageQ is a decision-support tool and clinical
                    urgency is always verified by qualified medical staff.
                  </span>
                </label>
                {fieldErrors.terms && (
                  <p
                    id="signup-terms-error"
                    className="mt-1.5 text-xs font-medium text-red-700"
                  >
                    {fieldErrors.terms}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isSubmitting || Boolean(successMessage)}
                className="mt-2 w-full"
              >
                {isSubmitting ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                    />
                    <span>Creating account…</span>
                  </>
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 border-t border-[#DCE5E8] pt-5 text-center text-xs text-slate-600">
              Already have an account?{' '}
              <Link
                href="/login"
                className="font-semibold text-teal-700 transition-colors hover:text-teal-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                Sign in.
              </Link>
            </div>
          </Card>
        </section>
      </div>
    </main>
  );
}
