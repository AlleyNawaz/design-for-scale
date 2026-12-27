import { boundaryValues, evaluateDecisionTable } from '@/domain/testing-sim-engines';

export interface RegistrationInput {
  email: string;
  password: string;
  confirm: string;
  existingEmails: string[];
}

export type RegistrationClass =
  | 'valid'
  | 'missing_email'
  | 'invalid_email'
  | 'missing_password'
  | 'password_too_short'
  | 'password_too_long'
  | 'mismatch'
  | 'duplicate'
  | 'invalid_type';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function classifyRegistration(input: Partial<RegistrationInput> & { email?: unknown; password?: unknown }): RegistrationClass {
  if (input.email !== undefined && typeof input.email !== 'string') return 'invalid_type';
  if (input.password !== undefined && typeof input.password !== 'string') return 'invalid_type';
  const email = typeof input.email === 'string' ? input.email.trim() : '';
  const password = typeof input.password === 'string' ? input.password : '';
  const confirm = typeof input.confirm === 'string' ? input.confirm : password;
  const existing = input.existingEmails ?? [];
  if (!email) return 'missing_email';
  if (!EMAIL_RE.test(email) || email.includes('..')) return 'invalid_email';
  if (!password) return 'missing_password';
  if (password.length < 8) return 'password_too_short';
  if (password.length > 64) return 'password_too_long';
  if (password !== confirm) return 'mismatch';
  if (existing.map((item) => item.toLowerCase()).includes(email.toLowerCase())) return 'duplicate';
  return 'valid';
}

export function passwordBoundaries(): number[] {
  return boundaryValues(8, 64);
}

export function registrationEquivalenceClasses(): Array<{ id: RegistrationClass; example: string; expected: string }> {
  return [
    { id: 'valid', example: 'learner@example.test / CorrectHorse1', expected: 'Account can be created' },
    { id: 'missing_email', example: 'empty email', expected: 'Reject missing email' },
    { id: 'invalid_email', example: 'learner.example.test', expected: 'Reject invalid email' },
    { id: 'password_too_short', example: '7 character password', expected: 'Reject short password' },
    { id: 'password_too_long', example: '65 character password', expected: 'Reject long password' },
    { id: 'duplicate', example: 'email already stored', expected: 'Reject duplicate account' },
    { id: 'invalid_type', example: 'password sent as a number', expected: 'Reject invalid type' },
  ];
}

export function shippingDecisionTable(isMember: boolean, cartTotal: number) {
  return evaluateDecisionTable(isMember, cartTotal);
}

export function generateRegistrationScenarios(requirement: string): string[] {
  const text = requirement.trim().toLowerCase();
  const scenarios = [
    'Valid email and password create one account.',
    'Missing email is rejected.',
    'Invalid email is rejected.',
    'Password length 7 and 8 are both checked.',
    'Password length 64 and 65 are both checked.',
    'Duplicate email is rejected.',
    'Mismatched confirmation is rejected.',
  ];
  if (text.includes('admin') || text.includes('role')) {
    scenarios.push('A normal user cannot register as an administrator.');
  }
  if (text.includes('rate') || text.includes('abuse')) {
    scenarios.push('Repeated registration attempts are rate limited.');
  }
  return scenarios;
}
