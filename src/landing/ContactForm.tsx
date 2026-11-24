import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { FormField } from '@/components/forms/FormField';
import { CONTACT_SUBJECTS, submitContactMessage, validateContact, type ContactInput } from '@/services/contactService';

const EMPTY_VALUES: ContactInput = { fullName: '', email: '', subject: '', message: '' };

type Status = 'idle' | 'submitting' | 'success' | 'error';

export function ContactForm() {
  const [values, setValues] = useState<ContactInput>(EMPTY_VALUES);
  const [attempted, setAttempted] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState('');

  const errors = attempted ? validateContact(values) : {};
  const update = (field: keyof ContactInput) => (event: { target: { value: string } }) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAttempted(true);
    if (status === 'submitting') return;
    if (Object.keys(validateContact(values)).length > 0) return;

    setStatus('submitting');
    setServerError('');
    const result = await submitContactMessage(values);
    if (result.ok) {
      setStatus('success');
      setValues(EMPTY_VALUES);
      setAttempted(false);
    } else {
      setStatus('error');
      setServerError(result.message);
    }
  };

  const resetForm = () => {
    setStatus('idle');
    setServerError('');
  };

  if (status === 'success') {
    return (
      <div className="lp-form-success" role="status">
        <CheckCircle2 size={36} aria-hidden="true" />
        <h3>Thank you for getting in touch</h3>
        <p>Your message has been received. We will review it and reply using the email address you provided.</p>
        <button type="button" className="button secondary" onClick={resetForm}>Send another message</button>
      </div>
    );
  }

  const submitting = status === 'submitting';

  return (
    <form className="lp-form" onSubmit={handleSubmit} noValidate>
      {status === 'error' && (
        <div className="lp-form-alert" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}
      <div className="lp-form-row">
        <FormField id="contact-name" label="Full name" error={errors.fullName}>
          <input id="contact-name" className="lp-input" type="text" autoComplete="name" value={values.fullName} onChange={update('fullName')} aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? 'contact-name-error' : undefined} disabled={submitting} />
        </FormField>
        <FormField id="contact-email" label="Email" error={errors.email}>
          <input id="contact-email" className="lp-input" type="email" autoComplete="email" value={values.email} onChange={update('email')} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'contact-email-error' : undefined} disabled={submitting} />
        </FormField>
      </div>
      <FormField id="contact-subject" label="Subject" error={errors.subject}>
        <select id="contact-subject" className="lp-input" value={values.subject} onChange={update('subject')} aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? 'contact-subject-error' : undefined} disabled={submitting}>
          <option value="">Select a subject</option>
          {CONTACT_SUBJECTS.map((subject) => (
            <option key={subject} value={subject}>{subject}</option>
          ))}
        </select>
      </FormField>
      <FormField id="contact-message" label="Message" error={errors.message} hint={`${values.message.trim().length} / 2000 characters`}>
        <textarea id="contact-message" className="lp-input lp-textarea" rows={6} value={values.message} onChange={update('message')} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'contact-message-error' : 'contact-message-hint'} disabled={submitting} />
      </FormField>
      <button type="submit" className="button primary lp-form-submit" disabled={submitting} aria-busy={submitting}>
        {submitting ? <><Loader2 size={17} className="lp-spin" aria-hidden="true" /> Sending message</> : <><Send size={17} aria-hidden="true" /> Send message</>}
      </button>
    </form>
  );
}
