// Basic format check for an email-like string: local@domain.tld (not RFC-complete).
export function isValidEmailFormat(email: string): boolean {
  if (!email) return false;

  // ^ start, [^\s@"']+ local part (no whitespace, @, or quotes),
  // @ at-sign, [^\s@"']+ domain, \. dot, [^\s@"']+ TLD, $ end
  const emailRegex = /^[^\s@"']+@[^\s@"']+\.[^\s@"']+$/;

  return emailRegex.test(email);
}
