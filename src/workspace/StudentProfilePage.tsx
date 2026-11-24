import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Pencil, X } from 'lucide-react';
import { useAuth, useCurrentUser } from '@/auth/AuthContext';
import { updateStudentProfile } from '@/auth/authService';
import { profileCompletion } from '@/auth/profileCompletion';
import { initialsFor } from '@/auth/roles';
import type { AuthUser, ProfileUpdate } from '@/auth/types';
import { YEARS_OF_STUDY, hasErrors, validateProfile, type FieldErrors, type ProfileFormValues } from '@/auth/validation';
import '@/workspace/profile.css';

type ProfileField = { name: keyof ProfileFormValues; label: string; hint?: string; full?: boolean; options?: string[]; multiline?: boolean };

const PROFILE_FIELDS: ProfileField[] = [
  { name: 'fullName', label: 'Full name' },
  { name: 'email', label: 'Login email', hint: 'Used to sign in. Cannot be changed here.', full: true },
  { name: 'universityEmail', label: 'University email', hint: 'Optional. Your university-issued address, if different from your login email.', full: true },
  { name: 'studentNumber', label: 'Student number', hint: 'Optional. Used to identify your record, never as a password.' },
  { name: 'university', label: 'University' },
  { name: 'campus', label: 'Campus' },
  { name: 'qualification', label: 'Qualification', full: true },
  { name: 'fieldOfStudy', label: 'Field of study' },
  { name: 'yearOfStudy', label: 'Year of study', options: YEARS_OF_STUDY },
  { name: 'careerInterests', label: 'Career interests', hint: 'For example: Software Development and Information Technology.', full: true, multiline: true },
  { name: 'skills', label: 'Skills', hint: 'Separate skills with commas, for example: Java, SQL, Git.', full: true, multiline: true },
];

function toFormValues(user: AuthUser): ProfileFormValues {
  return {
    fullName: user.name,
    email: user.email,
    universityEmail: user.universityEmail ?? '',
    studentNumber: user.studentNumber ?? '',
    university: user.university ?? '',
    campus: user.campus ?? '',
    qualification: user.qualification ?? '',
    fieldOfStudy: user.fieldOfStudy ?? '',
    yearOfStudy: user.yearOfStudy ?? '',
    careerInterests: user.careerInterests ?? '',
    skills: (user.skills ?? []).join(', '),
  };
}

function toProfileUpdate(values: ProfileFormValues): ProfileUpdate {
  return {
    name: values.fullName.trim(),
    email: values.email.trim(),
    universityEmail: values.universityEmail.trim() || undefined,
    studentNumber: values.studentNumber.trim() || undefined,
    university: values.university.trim() || undefined,
    campus: values.campus.trim() || undefined,
    qualification: values.qualification.trim() || undefined,
    fieldOfStudy: values.fieldOfStudy.trim() || undefined,
    yearOfStudy: values.yearOfStudy || undefined,
    careerInterests: values.careerInterests.trim() || undefined,
    skills: values.skills.split(',').map((skill) => skill.trim()).filter(Boolean),
  };
}

export function StudentProfilePage() {
  const user = useCurrentUser();
  const { updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ProfileFormValues>(() => toFormValues(user));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saveError, setSaveError] = useState('');
  const [saved, setSaved] = useState(false);
  const completion = profileCompletion(user);

  const startEditing = () => {
    setForm(toFormValues(user));
    setErrors({});
    setSaveError('');
    setSaved(false);
    setEditing(true);
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateProfile(form);
    setErrors(validation);
    if (hasErrors(validation)) return;
    const result = updateStudentProfile(user.id, toProfileUpdate(form));
    if (!result.ok) {
      setSaveError(result.message);
      return;
    }
    updateUser(result.user);
    setEditing(false);
    setSaved(true);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <span className="eyebrow">Student workspace</span>
          <h1>Your profile</h1>
          <p>Keep your academic details and career interests up to date so your guidance stays accurate.</p>
        </div>
      </div>

      {saved && (
        <div className="notice success" role="status"><CheckCircle2 size={17} /><span>Your profile has been saved.</span></div>
      )}

      <div className="profile-layout">
        <section className="card profile-card">
          <div className="profile-hero">
            <div className="avatar large">{initialsFor(user.name)}</div>
            <div>
              <h2>{user.name}</h2>
              <p>{user.qualification ?? 'Qualification not added yet'}</p>
              <span className="metric-chip">Student account</span>
            </div>
            {!editing && <button className="button secondary" onClick={startEditing}><Pencil size={15} /> Edit profile</button>}
          </div>

          {editing ? (
            <form className="profile-form" onSubmit={handleSave} noValidate>
              {PROFILE_FIELDS.map((field) => {
                const id = `profile-${field.name}`;
                const error = errors[field.name];
                const value = form[field.name];
                const onChange = (next: string) => {
                  setForm((current) => ({ ...current, [field.name]: next }));
                  setErrors((current) => ({ ...current, [field.name]: undefined }));
                  setSaveError('');
                };
                return (
                  <div className={`profile-field ${field.full ? 'full' : ''}`} key={field.name}>
                    <label htmlFor={id}>{field.label}</label>
                    {field.name === 'email'
                      ? <input id={id} type="email" value={value} disabled aria-describedby={field.hint ? `${id}-hint` : undefined} />
                      : field.options ? (
                      <select id={id} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)}>
                        <option value="">Not selected</option>
                        {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
                      </select>
                    ) : field.multiline ? (
                      <textarea id={id} rows={3} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} />
                    ) : (
                      <input id={id} type="text" value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} />
                    )}
                    {error ? <small className="profile-error">{error}</small> : field.hint && <small id={field.name === 'email' ? `${id}-hint` : undefined}>{field.hint}</small>}
                  </div>
                );
              })}
              {saveError && <div className="notice warning full"><AlertCircle size={16} /><span>{saveError}</span></div>}
              <div className="profile-actions full">
                <button type="button" className="button ghost" onClick={() => setEditing(false)}><X size={15} /> Cancel</button>
                <button type="submit" className="button primary">Save profile</button>
              </div>
            </form>
          ) : (
            <dl className="profile-details">
              <div><dt>Full name</dt><dd>{user.name}</dd></div>
              <div><dt>Login email</dt><dd>{user.email}</dd></div>
              <div><dt>University email</dt><dd>{user.universityEmail ?? 'Not added yet'}</dd></div>
              <div><dt>Student number</dt><dd>{user.studentNumber ?? 'Not added yet'}</dd></div>
              <div><dt>University</dt><dd>{user.university ?? 'Not added yet'}</dd></div>
              <div><dt>Campus</dt><dd>{user.campus ?? 'Not added yet'}</dd></div>
              <div><dt>Qualification</dt><dd>{user.qualification ?? 'Not added yet'}</dd></div>
              <div><dt>Field of study</dt><dd>{user.fieldOfStudy ?? 'Not added yet'}</dd></div>
              <div><dt>Year of study</dt><dd>{user.yearOfStudy ?? 'Not added yet'}</dd></div>
              <div className="full"><dt>Career interests</dt><dd>{user.careerInterests ?? 'Not added yet'}</dd></div>
              <div className="full"><dt>Skills</dt><dd>{user.skills?.length ? user.skills.join(', ') : 'Not added yet'}</dd></div>
            </dl>
          )}
        </section>

        <aside className="card profile-completion">
          <span className="eyebrow">Profile completion</span>
          <strong className="completion-value">{completion.percent}%</strong>
          <div className="completion-track" aria-hidden="true"><i style={{ width: `${completion.percent}%` }} /></div>
          {completion.missing.length ? (
            <>
              <p>Add these details to complete your profile:</p>
              <ul className="missing-list">
                {completion.missing.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </>
          ) : (
            <p>Your profile is complete.</p>
          )}
        </aside>
      </div>
    </>
  );
}
