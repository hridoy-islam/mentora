import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Loader2, Timer } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  logout,
  resendOtp,
  setLoggedInUser,
  verifyEmail
} from '@/redux/features/authSlice';
import { jwtDecode } from 'jwt-decode';
import { AppDispatch } from '@/redux/store';

export const VERIFY_EMAIL_KEY = 'mentora_verify_email';

const OTP_LENGTH = 4;
const RESEND_SECONDS = 30;

type VerifyLocationState = {
  email?: string;
  sendOtp?: boolean;
};

type VerifyEmailPageProps = {
  // 'auth': signup flow, inside the public layout with brand column
  // 'plain': login flow, standalone full-screen page
  variant?: 'auth' | 'plain';
};

export default function VerifyEmailPage({ variant = 'auth' }: VerifyEmailPageProps) {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state: any) => state.auth);

  const locationState = (location.state || {}) as VerifyLocationState;
  const [email] = useState<string | null>(
    () => locationState.email || localStorage.getItem(VERIFY_EMAIL_KEY)
  );

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(RESEND_SECONDS);
  const [isCooldownActive, setIsCooldownActive] = useState(true);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const otpSentRef = useRef(false);

  // No email to verify -> back to login
  useEffect(() => {
    if (!email) {
      navigate('/login', { replace: true });
      return;
    }
    // Keep the email so a refresh stays on this page
    localStorage.setItem(VERIFY_EMAIL_KEY, email);
  }, [email, navigate]);

  // An unverified user must not keep a session
  useEffect(() => {
    if (user && !user.isVerified) {
      dispatch(logout());
    }
  }, [user, dispatch]);

  // Send OTP when asked to (after sign-up / blocked session).
  // Clear the flag from history so a refresh doesn't send another one.
  useEffect(() => {
    if (!email || !locationState.sendOtp || otpSentRef.current) return;
    otpSentRef.current = true;
    dispatch(resendOtp({ email }));
    navigate(location.pathname, { replace: true, state: { email } });
  }, [email, locationState.sendOtp, dispatch, navigate, location.pathname]);

  useEffect(() => {
    if (!isCooldownActive) return;
    if (resendCooldown <= 0) {
      setIsCooldownActive(false);
      return;
    }
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [isCooldownActive, resendCooldown]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const index = inputRefs.current.indexOf(e.currentTarget);
    if (
      !/^[0-9]$/.test(e.key) &&
      e.key !== 'Backspace' &&
      e.key !== 'Delete' &&
      e.key !== 'Tab' &&
      e.key !== 'Enter' &&
      !e.metaKey &&
      !e.ctrlKey
    ) {
      e.preventDefault();
    }

    if (e.key === 'Backspace' || e.key === 'Delete') {
      setOtp((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      if (e.key === 'Backspace' && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const index = inputRefs.current.indexOf(e.target);
    const value = e.target.value.slice(-1);
    if (!/^[0-9]$/.test(value)) return;
    setOtp((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text').trim();
    if (!new RegExp(`^[0-9]{${OTP_LENGTH}}$`).test(text)) return;
    setOtp(text.split(''));
    inputRefs.current[OTP_LENGTH - 1]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email) return;

    const code = otp.join('');
    if (code.length !== OTP_LENGTH) {
      setError(`Please enter all ${OTP_LENGTH} digits.`);
      return;
    }

    setSubmitting(true);
    const isLoginFlow = variant === 'plain';
    const result: any = await dispatch(
      verifyEmail({ email, otp: code, login: isLoginFlow })
    );

    if (verifyEmail.fulfilled.match(result)) {
      localStorage.removeItem(VERIFY_EMAIL_KEY);
      const accessToken = result?.payload?.data?.accessToken;

      // Login flow: sign the user in and go straight to their dashboard
      if (isLoginFlow && accessToken) {
        const { role } = jwtDecode<{ role?: string }>(accessToken);
        dispatch(setLoggedInUser(accessToken));
        navigate(role === 'student' ? '/student' : '/dashboard', {
          replace: true
        });
        return;
      }

      setSubmitting(false);
      if (isLoginFlow) {
        // Already verified earlier (no token issued) -> sign in normally
        navigate('/login', { replace: true });
        return;
      }
      setIsVerified(true);
    } else {
      setSubmitting(false);
      setError(
        result?.payload?.message ||
          result?.payload?.errorSources?.[0]?.message ||
          'Invalid OTP. Please try again.'
      );
    }
  };

  const handleResend = async () => {
    if (!email || isCooldownActive || resending) return;
    setError('');
    setResending(true);
    const result: any = await dispatch(resendOtp({ email }));
    setResending(false);
    if (resendOtp.fulfilled.match(result)) {
      setOtp(Array(OTP_LENGTH).fill(''));
      setResendCooldown(RESEND_SECONDS);
      setIsCooldownActive(true);
      inputRefs.current[0]?.focus();
    } else {
      setError(result?.payload?.message || 'Failed to resend OTP. Please try again.');
    }
  };

  const content = (
    <>
      {isVerified ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center text-center"
        >
          <CheckCircle2 className="mb-4 h-16 w-16 text-green-600" />
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            Thank you!
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Your email{' '}
            <span className="font-semibold text-gray-900">{email}</span>{' '}
            has been verified successfully. You can now sign in to your
            account.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login', { replace: true })}
            className="mt-6 flex h-10 w-full items-center justify-center rounded bg-supperagent text-sm font-semibold text-white shadow-md transition-all hover:bg-supperagent/90"
          >
            Go to Login
          </button>
        </motion.div>
      ) : (
        <>
          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900">
              Verify your email
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              We've sent a {OTP_LENGTH}-digit code to{' '}
              <span className="font-semibold text-gray-900">{email}</span>.
              Enter it below to verify your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} onPaste={handlePaste} className="space-y-6">
            <div className="flex justify-between gap-3 sm:gap-4">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={handleInput}
                  onKeyDown={handleKeyDown}
                  onFocus={(e) => e.target.select()}
                  ref={(el) => (inputRefs.current[index] = el)}
                  disabled={submitting}
                  autoFocus={index === 0}
                  className="flex h-12 w-12 items-center justify-center rounded-lg border border-gray-300 bg-white text-center text-xl font-semibold shadow-sm outline-none transition-all focus:border-supperagent focus:ring-1 focus:ring-supperagent disabled:opacity-50 sm:h-14 sm:w-14"
                />
              ))}
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={otp.some((d) => d === '') || submitting}
              className="flex h-10 w-full items-center justify-center gap-2 rounded bg-supperagent text-sm font-semibold text-white shadow-md transition-all hover:bg-supperagent/90 disabled:opacity-70"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Verifying...' : 'Verify Email'}
            </motion.button>
          </form>

          {error && (
            <Badge
              variant="outline"
              className="mt-4 w-full justify-center border-red-200 bg-red-50 py-2 text-red-600"
            >
              {error}
            </Badge>
          )}

          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-center text-sm">
              <span className="mr-2 text-gray-500">Didn't receive code?</span>
              <button
                type="button"
                onClick={handleResend}
                disabled={isCooldownActive || resending}
                className={`inline-flex items-center gap-1 font-semibold transition-colors ${
                  isCooldownActive || resending
                    ? 'cursor-not-allowed text-gray-400'
                    : 'text-supperagent hover:text-mentora hover:underline'
                }`}
              >
                {resending ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Sending...
                  </>
                ) : isCooldownActive ? (
                  <>
                    <Timer className="h-3 w-3" />
                    Resend in {resendCooldown}s
                  </>
                ) : (
                  'Resend'
                )}
              </button>
            </div>

            <div className="text-center">
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 text-xs font-semibold text-gray-600 transition-colors hover:text-supperagent"
              >
                <ArrowLeft className="h-3 w-3" />
                Back to Sign In
              </Link>
            </div>
          </div>
        </>
      )}
    </>
  );

  if (variant === 'plain') {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-slate-50 px-4 py-10">
        <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-lg sm:p-8">
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full overflow-hidden bg-white">
      {/* Left Column - Brand & Visuals */}
      <div className="relative hidden w-[45%] flex-col items-center justify-center bg-gradient-to-tr from-supperagent to-supperagent/70 p-8 text-white lg:flex">
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-10"></div>
        <div className="relative z-10 max-w-md text-center">
          <motion.img
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            src="/auth.png"
            alt="Email Verification"
            className="mx-auto mb-8 w-full max-w-sm rounded-xl drop-shadow-2xl"
          />
          <h1 className="mb-3 text-3xl font-bold">Verify Your Email</h1>
          <p className="text-lg leading-relaxed text-white/80">
            One last step to secure your account.
          </p>
        </div>
      </div>

      {/* Right Column - Content */}
      <div className="flex flex-1 items-center justify-center bg-white p-4 lg:p-8">
        <div className="w-full max-w-md">{content}</div>
      </div>
    </div>
  );
}
