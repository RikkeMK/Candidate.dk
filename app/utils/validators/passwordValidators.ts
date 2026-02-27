// Password validation functions

// Minimum length - Checks if password has the minimum predefined length. Returns true or false.
export function hasMinimumLength(password: string): boolean {
  const minLength = 8;
  return password?.length >= minLength;
}

// Uppercase check - checks if password contains uppercase letters. At least one.
export function hasUppercase(password: string): boolean {
  return /[A-Z]/.test(password);
}

// Lowercase check - checks if password contains lowercase letters.
export function hasLowercase(password: string): boolean {
  return /[a-z]/.test(password);
}

// Number check - checks if password contains numbers.
export function hasNumbers(password: string): boolean {
  return /\d/.test(password);
}

// Special character check - checks if the password contains special characters.
export function hasSpecialCharacters(password: string): boolean {
  const special = /[ `!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/;

  return special.test(password);
}

// Overall strength calculation - validates the passwords overall strength.
export type PasswordStrength = "unacceptable" | "weak" | "medium" | "strong";

export function getPasswordStrength(password: string): PasswordStrength {
  const minLength = hasMinimumLength(password);

  const checks = [
    minLength,
    hasUppercase(password),
    hasLowercase(password),
    hasNumbers(password),
    hasSpecialCharacters(password),
  ];

  const score = checks.filter(Boolean).length;

  if (!minLength)
    throw new Error("Password must be at least 8 characters long!");
  if (score <= 2)
    throw new Error(
      "Password must contain at least one special character, one number, one uppercase and one lowercase letter",
    );
  if (score <= 4)
    throw new Error(
      "Password must contain at least one special character, one number, one uppercase and one lowercase letter",
    );
  return "strong";
}
