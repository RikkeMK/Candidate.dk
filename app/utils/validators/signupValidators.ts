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
  postalCode?: string;
}

export function validateRequiredFields(data: SignupFormData): Error | null {
  if (
    !data.email ||
    !data.password ||
    !data.confirmPassword ||
    !data.firstName ||
    !data.lastName
  ) {
    throw new Error("Please fill out all fields");
  }
  return null;
}

export function validatePassword(data: SignupFormData): Error | null {
  if (data.password !== data.confirmPassword) {
    throw new Error("Passwords do not match");
  }
  return null;
}

export function validateRecruiterFields(data: SignupFormData): Error | null {
  if (data.role === "recruiter") {
    if (!data.companyName || !data.city || !data.street || !data.postalCode) {
      throw new Error("Please fill out all fields");
    }
  }
  return null;
}
