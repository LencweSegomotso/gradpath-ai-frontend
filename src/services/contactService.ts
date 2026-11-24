import { emailError } from '@/auth/validation';
import { supabase } from '@/lib/supabase';

export const CONTACT_SUBJECTS = ['General enquiry', 'Student account', 'Career guidance', 'Technical support', 'Partnerships', 'Other'];

export type ContactInput = { fullName: string; email: string; subject: string; message: string };
export type ContactErrors = Partial<Record<keyof ContactInput, string>>;
export type ContactResult = { ok: true } | { ok: false; message: string };

export function validateContact(values: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  const name = values.fullName.trim();
  if (name.length < 2) errors.fullName = 'Enter your full name (at least 2 characters).';
  else if (name.length > 100) errors.fullName = 'Your name must be 100 characters or fewer.';
  const emailProblem = emailError(values.email.trim());
  if (emailProblem) errors.email = emailProblem;
  if (!CONTACT_SUBJECTS.includes(values.subject)) errors.subject = 'Choose a subject for your message.';
  const message = values.message.trim();
  if (message.length < 10) errors.message = 'Your message should be at least 10 characters.';
  else if (message.length > 2000) errors.message = 'Your message must be 2000 characters or fewer.';
  return errors;
}

export async function submitContactMessage(values: ContactInput): Promise<ContactResult> {
  if (!supabase) {
    return { ok: false, message: 'Messages cannot be sent from this site right now. Please try again later.' };
  }
  try {
    const { error } = await supabase.from('contact_messages').insert({
      full_name: values.fullName.trim(),
      email: values.email.trim(),
      subject: values.subject,
      message: values.message.trim(),
    });
    if (error) return { ok: false, message: 'We could not send your message. Check your connection and try again.' };
    return { ok: true };
  } catch {
    return { ok: false, message: 'We could not send your message. Check your connection and try again.' };
  }
}
