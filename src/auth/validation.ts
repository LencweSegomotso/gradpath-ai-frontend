export type FieldErrors = Record<string, string | undefined>;

export type RegistrationValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  studentNumber: string;
  university: string;
  campus: string;
  qualification: string;
  fieldOfStudy: string;
  yearOfStudy: string;
  acceptedTerms: boolean;
};

export type ProfileFormValues = {
  fullName: string;
  email: string;
  universityEmail: string;
  studentNumber: string;
  university: string;
  campus: string;
  qualification: string;
  fieldOfStudy: string;
  yearOfStudy: string;
  careerInterests: string;
  skills: string;
};

export const YEARS_OF_STUDY = ['Year 1', 'Year 2', 'Year 3', 'Year 4', 'Postgraduate'];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_PATTERN = /^[\p{L}][\p{L}' .-]+$/u;

export const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: (value: string) => value.length >= 8 },
  { id: 'upper', label: 'One uppercase letter', test: (value: string) => /[A-Z]/.test(value) },
  { id: 'lower', label: 'One lowercase letter', test: (value: string) => /[a-z]/.test(value) },
  { id: 'number', label: 'One number', test: (value: string) => /\d/.test(value) },
  { id: 'symbol', label: 'One symbol', test: (value: string) => /[^A-Za-z0-9]/.test(value) },
];

const STRENGTH_LABELS = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];

export function passwordStrength(value: string): { score: number; label: string } {
  if (!value) return { score: 0, label: 'Not entered' };
  const met = PASSWORD_RULES.filter((rule) => rule.test(value)).length;
  const score = Math.min(4, Math.max(0, met - 1));
  return { score, label: STRENGTH_LABELS[score] };
}

export function emailError(value: string): string | undefined {
  const email = value.trim();
  if (!email) return 'Enter your email address.';
  if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address, for example name@university.ac.za.';
  return undefined;
}

export function passwordError(value: string): string | undefined {
  if (!value) return 'Create a password.';
  return PASSWORD_RULES.every((rule) => rule.test(value)) ? undefined : 'Your password does not meet every requirement.';
}

export function hasErrors(errors: FieldErrors) {
  return Object.values(errors).some(Boolean);
}

export function validateLogin(values: { email: string; password: string }): FieldErrors {
  return {
    email: emailError(values.email),
    password: values.password ? undefined : 'Enter your password.',
  };
}

function nameError(value: string): string | undefined {
  const name = value.trim();
  return name.length < 2 || !NAME_PATTERN.test(name) ? 'Enter your full name using letters only.' : undefined;
}

function studentNumberError(value: string): string | undefined {
  const number = value.trim();
  return !number || /^\d{6,12}$/.test(number) ? undefined : 'Student numbers contain 6 to 12 digits.';
}

function requiredError(value: string, message: string): string | undefined {
  return value.trim() ? undefined : message;
}

export function validateRegistration(values: RegistrationValues): FieldErrors {
  return {
    fullName: nameError(values.fullName),
    email: emailError(values.email),
    password: passwordError(values.password),
    confirmPassword: values.confirmPassword === values.password ? undefined : 'Passwords do not match.',
    studentNumber: studentNumberError(values.studentNumber),
    university: requiredError(values.university, 'Enter the university you attend.'),
    campus: requiredError(values.campus, 'Enter your campus.'),
    qualification: requiredError(values.qualification, 'Enter the qualification you are studying or have completed.'),
    fieldOfStudy: requiredError(values.fieldOfStudy, 'Enter your field of study.'),
    yearOfStudy: values.yearOfStudy ? undefined : 'Select your year of study.',
    acceptedTerms: values.acceptedTerms ? undefined : 'Accept the terms and privacy policy to create an account.',
  };
}

export function validateProfile(values: ProfileFormValues): FieldErrors {
  const universityEmail = values.universityEmail.trim();
  return {
    fullName: nameError(values.fullName),
    email: emailError(values.email),
    universityEmail: universityEmail ? emailError(universityEmail) : undefined,
    studentNumber: studentNumberError(values.studentNumber),
  };
}
