import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { AuthLayout, Field, pause } from '@/auth/AuthLayout';
import { emailError } from '@/auth/validation';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const error = submitted ? emailError(email) : undefined;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    setSubmitted(true);
    if (emailError(email)) return;
    setLoading(true);
    await pause(900);
    setLoading(false);
    setSentTo(email.trim());
  };

  const startAgain = () => {
    setSentTo(null);
    setSubmitted(false);
  };

  return (
    <AuthLayout>
      <Link to="/login" className="ga-back"><ArrowLeft size={15} /> Back to sign in</Link>

      {sentTo ? (
        <div className="ga-success">
          <div className="ga-success-icon"><CheckCircle2 size={30} /></div>
          <span className="ga-eyebrow">Request received</span>
          <h2 className="ga-card-head-title">Check your inbox</h2>
          <p className="ga-hint">If an account exists for <strong>{sentTo}</strong>, a password reset link will be sent to that address. The link expires after 60 minutes.</p>
          <Link to="/login" className="ga-btn">Return to sign in <ArrowRight size={17} /></Link>
          <button type="button" className="ga-link" onClick={startAgain}>Use a different email address</button>
          <p className="ga-note">Email delivery is not yet connected. This request is recorded but no message is sent.</p>
        </div>
      ) : (
        <>
          <div className="ga-card-head">
            <span className="ga-eyebrow">Account recovery</span>
            <h2>Reset your password</h2>
            <p>Enter the email address linked to your account and we will send instructions for choosing a new password.</p>
          </div>
          <form className="ga-form" onSubmit={handleSubmit} noValidate>
            <Field id="reset-email" label="Email address" icon={Mail} error={error}>
              <input id="reset-email" className="ga-input" type="email" autoComplete="email" placeholder="you@university.ac.za" value={email} aria-invalid={Boolean(error)} onChange={(event) => setEmail(event.target.value)} />
            </Field>
            <button type="submit" className="ga-btn" disabled={loading}>
              {loading ? <><span className="ga-spinner" aria-hidden="true" /> Sending request…</> : <>Send reset instructions <ArrowRight size={17} /></>}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
