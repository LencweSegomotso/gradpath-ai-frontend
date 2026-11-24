import type { ReactNode } from 'react';

type FormFieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
};

export function FormField({ id, label, error, hint, children }: FormFieldProps) {
  return (
    <div className="lp-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? <p className="lp-field-error" id={`${id}-error`} role="alert">{error}</p> : hint ? <p className="lp-field-hint" id={`${id}-hint`}>{hint}</p> : null}
    </div>
  );
}
