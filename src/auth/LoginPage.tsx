import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, MailCheck } from 'lucide-react';
import { AuthLayout, Field, pause } from '@/auth/AuthLayout';
import { useAuth } from '@/auth/AuthContext';
import { authenticate, verifyDevOtp } from '@/auth/authService';
import type { AuthUser } from '@/auth/types';
import { homePathForRole } from '@/auth/roles';
import { hasErrors, validateLogin } from '@/auth/validation';

const OTP_LENGTH = 6;

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return email;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${'*'.repeat(Math.max(1, local.length - visible.length))}@${domain}`;
}

type OtpStepProps = {
  email: string;
  pendingUser: AuthUser;
  onVerified: (redirectTo: string) => void;
  onBack: () => void;
};

const RESEND_COOLDOWN_SECONDS = 45;

function OtpStep({ email, pendingUser, onVerified, onBack }: OtpStepProps) {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [resent, setResent] = useState(false);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => { inputsRef.current[0]?.focus(); }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const code = digits.join('');

  const submit = (value: string) => {
    if (verifying || succeeded || value.length !== OTP_LENGTH) return;
    setVerifying(true);
    void (async () => {
      const valid = await verifyDevOtp(value);
      window.setTimeout(() => {
        if (!valid) {
          setVerifying(false);
          setError('The verification code is incorrect. Please try again.');
          setDigits(Array(OTP_LENGTH).fill(''));
          inputsRef.current[0]?.focus();
          return;
        }
        setVerifying(false);
        setSucceeded(true);
        onVerified(homePathForRole(pendingUser.role));
      }, 700);
    })();
  };

  const setDigit = (index: number, raw: string) => {
    if (verifying) return;
    const clean = raw.replace(/\D/g, '');
    setError('');
    if (!clean) {
      setDigits((current) => current.map((digit, position) => (position === index ? '' : digit)));
      return;
    }
    setDigits((current) => {
      const next = [...current];
      let cursor = index;
      for (const char of clean) {
        if (cursor >= OTP_LENGTH) break;
        next[cursor] = char;
        cursor += 1;
      }
      const joined = next.join('');
      if (joined.length === OTP_LENGTH && !joined.includes('')) window.setTimeout(() => submit(joined), 0);
      else inputsRef.current[Math.min(cursor, OTP_LENGTH - 1)]?.focus();
      return next;
    });
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) inputsRef.current[index - 1]?.focus();
    if (event.key === 'ArrowLeft' && index > 0) inputsRef.current[index - 1]?.focus();
    if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) inputsRef.current[index + 1]?.focus();
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    if (verifying) return;
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    setError('');
    setDigits(() => {
      const next = Array(OTP_LENGTH).fill('').map((_, index) => pasted[index] ?? '');
      const joined = next.join('');
      if (joined.length === OTP_LENGTH) window.setTimeout(() => submit(joined), 0);
      return next;
    });
  };

  const resend = () => {
    if (cooldown > 0 || verifying) return;
    setCooldown(RESEND_COOLDOWN_SECONDS);
    setResent(true);
    setError('');
    setDigits(Array(OTP_LENGTH).fill(''));
    inputsRef.current[0]?.focus();
    window.setTimeout(() => setResent(false), 4000);
  };

  const maskedEmail = maskEmail(email);

  return (
    <>
      <div className="ga-otp-hero">
        <span className="ga-otp-badge" aria-hidden="true"><MailCheck size={26} /></span>
      </div>
      <div className="ga-card-head">
        <span className="ga-eyebrow">Security check</span>
        <h2>Verify it's you</h2>
        <p>
          Enter the 6-digit verification code to continue to your GradPath AI account.
          {' '}We sent it to <strong>{maskedEmail}</strong>.
        </p>
      </div>

      {succeeded && (
        <div className="ga-alert success" role="status"><CheckCircle2 size={17} /><span>Verification successful.</span></div>
      )}
      {error && (
        <div className="ga-alert error" role="alert">
          <AlertCircle size={17} />
          <span>{error}</span>
        </div>
      )}

      <div
        className="ga-otp-row"
        role="group"
        aria-label={`Verification code: ${OTP_LENGTH} digits`}
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => { inputsRef.current[index] = element; }}
            className="ga-otp-input"
            type="password"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={OTP_LENGTH}
            value={digit}
            aria-label={`Digit ${index + 1} of ${OTP_LENGTH}`}
            aria-invalid={Boolean(error)}
            disabled={verifying || succeeded}
            onChange={(event) => setDigit(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={handlePaste}
            onFocus={(event) => event.target.select()}
          />
        ))}
      </div>

          <button
            type="button"
            className="ga-btn"
            disabled={verifying || succeeded || code.length !== OTP_LENGTH}
            onClick={() => submit(code)}
          >
            {verifying ? <><span className="ga-spinner" aria-hidden="true" /> Verifying…</> : succeeded ? <>Verification successful</> : <>Verify and continue <ArrowRight size={17} /></>}
          </button>

          <p className="ga-hint" aria-live="polite">
            {resent
              ? 'A new verification code is ready. Enter it above to continue.'
              : cooldown > 0
                ? `You can request a new code in ${cooldown}s.`
                : "Didn't receive the code?"}
          </p>

          <div className="ga-row">
            <button
              type="button"
              className="ga-link"
              onClick={resend}
              disabled={cooldown > 0 || verifying || succeeded}
            >
              {cooldown > 0 ? `Resend code available in ${cooldown}s` : 'Resend code'}
            </button>
            <button type="button" className="ga-link" onClick={onBack}>Back to sign in</button>
          </div>

          <p className="ga-note">Enter the verification code associated with your sign-in. This step keeps your account secure.</p>
    </>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();
  const registeredEmail = (location.state as { registeredEmail?: string } | null)?.registeredEmail;
  const [email, setEmail] = useState(registeredEmail ?? '');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [otpStep, setOtpStep] = useState<{ email: string; remember: boolean; pendingUser: AuthUser } | null>(null);
  const errors = validateLogin({ email, password });
  const visibleErrors = submitted ? errors : {};

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    setSubmitted(true);
    setFormError('');
    if (hasErrors(errors)) return;
    setLoading(true);
    await pause(400);

    // Frontend-only development login: the local account store validates the email and
    // password. Wrong credentials are rejected before the OTP screen.
    const result = await authenticate(email, password);
    setLoading(false);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    setOtpStep({ email: result.user.email.toLowerCase(), remember, pendingUser: result.user });
  };

  if (otpStep) {
    return (
      <AuthLayout>
        <OtpStep
          email={otpStep.email}
          pendingUser={otpStep.pendingUser}
          onVerified={(redirectTo) => {
            signIn(otpStep.pendingUser, otpStep.remember);
            navigate(redirectTo, { replace: true });
          }}
          onBack={() => setOtpStep(null)}
        />
        <div className="ga-foot">
          <span>New to GradPath AI?</span>
          <Link to="/register" className="ga-link">Create a student account</Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="ga-card-head">
        <span className="ga-eyebrow">Sign in</span>
        <h2>Welcome back</h2>
        <p>Sign in to continue to your GradPath AI workspace.</p>
      </div>

      {registeredEmail && (
        <div className="ga-alert success" role="status"><CheckCircle2 size={17} /><span>Your account was created for <strong>{registeredEmail}</strong>. Sign in to continue.</span></div>
      )}
      {formError && (
        <div className="ga-alert error" role="alert"><AlertCircle size={17} /><span>{formError}</span></div>
      )}

      <form className="ga-form" onSubmit={handleSubmit} noValidate>
        <Field id="login-email" label="Email address" icon={Mail} error={visibleErrors.email}>
          <input
            id="login-email"
            className="ga-input"
            type="email"
            autoComplete="email"
            placeholder="you@university.ac.za"
            value={email}
            aria-invalid={Boolean(visibleErrors.email)}
            aria-describedby={visibleErrors.email ? 'login-email-error' : undefined}
            onChange={(event) => { setEmail(event.target.value); setFormError(''); }}
          />
        </Field>

        <Field id="login-password" label="Password" icon={Lock} error={visibleErrors.password}>
          <input
            id="login-password"
            className="ga-input has-toggle"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            aria-invalid={Boolean(visibleErrors.password)}
            aria-describedby={visibleErrors.password ? 'login-password-error' : undefined}
            onChange={(event) => { setPassword(event.target.value); setFormError(''); }}
          />
          <button
            type="button"
            className="ga-toggle"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </Field>

        <div className="ga-row">
          <label className="ga-check">
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
            Remember me on this device
          </label>
          <Link to="/forgot-password" className="ga-link">Forgot password?</Link>
        </div>

        <button type="submit" className="ga-btn" disabled={loading}>
          {loading ? <><span className="ga-spinner" aria-hidden="true" /> Signing in…</> : <>Sign in <ArrowRight size={17} /></>}
        </button>
      </form>

      <div className="ga-foot">
        <span>New to GradPath AI?</span>
        <Link to="/register" className="ga-link">Create a student account</Link>
      </div>
    </AuthLayout>
  );
}