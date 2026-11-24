import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, BookOpen, CalendarDays, Check, Eye, EyeOff, GraduationCap, Hash, Landmark, Lock, Mail, MapPin, User } from 'lucide-react';
import { AuthLayout, Field, pause } from '@/auth/AuthLayout';
import { registerStudent } from '@/auth/authService';
import { PASSWORD_RULES, YEARS_OF_STUDY, hasErrors, passwordStrength, validateRegistration, type FieldErrors, type RegistrationValues } from '@/auth/validation';

const emptyForm: RegistrationValues = {
  fullName: '', email: '', password: '', confirmPassword: '', studentNumber: '', university: '', campus: '',
  qualification: '', fieldOfStudy: '', yearOfStudy: '', acceptedTerms: false,
};

export function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<RegistrationValues>(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [remoteErrors, setRemoteErrors] = useState<FieldErrors>({});
  const errors = { ...validateRegistration(form), ...remoteErrors };
  const visibleErrors = submitted ? errors : {};
  const strength = passwordStrength(form.password);

  const updateField = <K extends keyof RegistrationValues>(field: K, value: RegistrationValues[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
    setRemoteErrors({});
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    setSubmitted(true);
    setRemoteErrors({});
    if (hasErrors(validateRegistration(form))) return;
    setLoading(true);
    await pause(900);
    const result = await registerStudent(form);
    setLoading(false);
    if (!result.ok) {
      setRemoteErrors(result.errors);
      return;
    }
    navigate('/login', { replace: true, state: { registeredEmail: form.email.trim() } });
  };

  return (
    <AuthLayout wide>
      <div className="ga-card-head">
        <span className="ga-eyebrow">Student registration</span>
        <h2>Create your student account</h2>
        <p>Your details personalize your career guidance. You can complete your profile after signing in.</p>
      </div>

      {errors.form && (
        <div className="ga-alert error" role="alert"><AlertCircle size={17} /><span>{errors.form}</span></div>
      )}

      <form className="ga-form" onSubmit={handleSubmit} noValidate>
        <div className="ga-form-grid">
          <Field id="reg-name" label="Full name" icon={User} error={visibleErrors.fullName}>
            <input id="reg-name" className="ga-input" autoComplete="name" placeholder="Thandi Nkosi" value={form.fullName} aria-invalid={Boolean(visibleErrors.fullName)} onChange={(event) => updateField('fullName', event.target.value)} />
          </Field>
          <Field id="reg-number" label="Student number (optional)" icon={Hash} error={visibleErrors.studentNumber} hint={visibleErrors.studentNumber ? undefined : 'Add this later from your profile if you prefer.'}>
            <input id="reg-number" className="ga-input" inputMode="numeric" autoComplete="off" placeholder="Your university student number" value={form.studentNumber} aria-invalid={Boolean(visibleErrors.studentNumber)} onChange={(event) => updateField('studentNumber', event.target.value)} />
          </Field>
          <div className="full">
            <Field id="reg-email" label="University email" icon={Mail} error={visibleErrors.email} hint={visibleErrors.email ? undefined : 'This becomes your account email address.'}>
              <input id="reg-email" className="ga-input" type="email" autoComplete="email" placeholder="you@university.ac.za" value={form.email} aria-invalid={Boolean(visibleErrors.email)} onChange={(event) => updateField('email', event.target.value)} />
            </Field>
          </div>
          <Field id="reg-password" label="Password" icon={Lock} error={visibleErrors.password}>
            <input id="reg-password" className="ga-input has-toggle" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Create a password" value={form.password} aria-invalid={Boolean(visibleErrors.password)} onChange={(event) => updateField('password', event.target.value)} />
            <button type="button" className="ga-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </Field>
          <Field id="reg-confirm" label="Confirm password" icon={Lock} error={visibleErrors.confirmPassword}>
            <input id="reg-confirm" className="ga-input" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Repeat your password" value={form.confirmPassword} aria-invalid={Boolean(visibleErrors.confirmPassword)} onChange={(event) => updateField('confirmPassword', event.target.value)} />
          </Field>
          <div className="full">
            <div className="ga-strength" aria-live="polite">
              <div className="ga-strength-track" aria-hidden="true">
                {[0, 1, 2, 3].map((segment) => <i key={segment} className={segment < strength.score ? `filled level-${strength.score}` : ''} />)}
              </div>
              <span>Password strength: <strong>{strength.label}</strong></span>
            </div>
            <ul className="ga-rules" aria-label="Password requirements">
              {PASSWORD_RULES.map((rule) => {
                const met = rule.test(form.password);
                return <li key={rule.id} className={met ? 'met' : ''}><Check size={14} aria-hidden="true" /> {rule.label}</li>;
              })}
            </ul>
          </div>
          <Field id="reg-university" label="University" icon={Landmark} error={visibleErrors.university}>
            <input id="reg-university" className="ga-input" autoComplete="organization" placeholder="Tshwane University of Technology" value={form.university} aria-invalid={Boolean(visibleErrors.university)} onChange={(event) => updateField('university', event.target.value)} />
          </Field>
          <Field id="reg-campus" label="Campus" icon={MapPin} error={visibleErrors.campus}>
            <input id="reg-campus" className="ga-input" placeholder="Emalahleni Campus" value={form.campus} aria-invalid={Boolean(visibleErrors.campus)} onChange={(event) => updateField('campus', event.target.value)} />
          </Field>
          <Field id="reg-qualification" label="Qualification" icon={GraduationCap} error={visibleErrors.qualification}>
            <input id="reg-qualification" className="ga-input" placeholder="Advanced Diploma in Computer Science" value={form.qualification} aria-invalid={Boolean(visibleErrors.qualification)} onChange={(event) => updateField('qualification', event.target.value)} />
          </Field>
          <Field id="reg-field" label="Field of study" icon={BookOpen} error={visibleErrors.fieldOfStudy}>
            <input id="reg-field" className="ga-input" placeholder="Computer Science" value={form.fieldOfStudy} aria-invalid={Boolean(visibleErrors.fieldOfStudy)} onChange={(event) => updateField('fieldOfStudy', event.target.value)} />
          </Field>
          <Field id="reg-year" label="Year of study" icon={CalendarDays} error={visibleErrors.yearOfStudy}>
            <select id="reg-year" className="ga-input" value={form.yearOfStudy} aria-invalid={Boolean(visibleErrors.yearOfStudy)} onChange={(event) => updateField('yearOfStudy', event.target.value)}>
              <option value="">Select a year</option>
              {YEARS_OF_STUDY.map((year) => <option key={year} value={year}>{year}</option>)}
            </select>
          </Field>
          <div className="full">
            <label className="ga-check">
              <input type="checkbox" checked={form.acceptedTerms} aria-invalid={Boolean(visibleErrors.acceptedTerms)} onChange={(event) => updateField('acceptedTerms', event.target.checked)} />
              <span>I agree to the <Link to="/terms" className="ga-link">Terms of Service</Link> and <Link to="/privacy" className="ga-link">Privacy Policy</Link>.</span>
            </label>
            {visibleErrors.acceptedTerms && <p className="ga-error" role="alert">{visibleErrors.acceptedTerms}</p>}
          </div>
        </div>

        <button type="submit" className="ga-btn" disabled={loading}>
          {loading ? <><span className="ga-spinner" aria-hidden="true" /> Creating account…</> : <>Create account <ArrowRight size={17} /></>}
        </button>
      </form>

      <div className="ga-foot">
        <span>Already registered?</span>
        <Link to="/login" className="ga-link">Sign in</Link>
      </div>
    </AuthLayout>
  );
}
