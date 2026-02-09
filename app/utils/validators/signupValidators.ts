export interface SignupFormData {
  email?: string;
  password?: string;
  confirmPassword?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  companyName?: string;
  city?: string;
  street?: string;
  postalCode?: number;
}

export function validateRequiredFields(data: SignupFormData): string | null {
  if (!data.email || !data.password || !data.confirmPassword || !data.firstName || !data.lastName) {
    return "Please fill out all fields";
  }
  return null;
}

export function validatePassword(data: SignupFormData): string | null {
  if (data.password !== data.confirmPassword) {
    return "Passwords do not match";
  }
  return null;
}

export function validateRecruiterFields(data: SignupFormData): string | null {
  if (data.role === 'recruiter') {
    if (!data.companyName || !data.city || !data.street || !data.postalCode) {
      return "Please fill out all fields"
    }
  }
  return null;
}