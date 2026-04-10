/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 * Minimum 8 characters
 */
export const isValidPassword = (password: string): boolean => {
  return password.length >= 8;
};

/**
 * Validate phone number (basic)
 */
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/;
  return phoneRegex.test(phone);
};

/**
 * Validate required field
 */
export const isRequired = (value: any): boolean => {
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  return value !== null && value !== undefined;
};
/**
 * Validation Utilities
 * Form validation and data validation helpers
 */

// ============================================================================
// Email Validation
// ============================================================================

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Get email validation error message
 */
export function validateEmail(email: string): string | null {
  if (!email) return "Email is required";
  if (!isValidEmail(email)) return "Please enter a valid email address";
  return null;
}

// ============================================================================
// Password Validation
// ============================================================================

/**
 * Validate password strength
 * Requirements:
 * - At least 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 */
export function isStrongPassword(password: string): boolean {
  if (password.length < 8) return false;
  if (!/[A-Z]/.test(password)) return false;
  if (!/[a-z]/.test(password)) return false;
  if (!/[0-9]/.test(password)) return false;
  return true;
}

/**
 * Get password validation error message
 */
export function validatePassword(password: string): string | null {
  if (!password) return "Password is required";
  if (password.length < 8) return "Password must be at least 8 characters";
  if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter";
  if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter";
  if (!/[0-9]/.test(password)) return "Password must contain at least one number";
  return null;
}

/**
 * Validate password confirmation
 */
export function validatePasswordConfirmation(password: string, confirmation: string): string | null {
  if (!confirmation) return "Please confirm your password";
  if (password !== confirmation) return "Passwords do not match";
  return null;
}

// ============================================================================
// Phone Validation
// ============================================================================

/**
 * Validate phone number format (international format)
 */
export function isValidPhone(phone: string): boolean {
  // Accepts: +1234567890, (123) 456-7890, 123-456-7890, etc.
  const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;
  return phoneRegex.test(phone);
}

/**
 * Get phone validation error message
 */
export function validatePhone(phone: string): string | null {
  if (!phone) return null; // Phone is optional
  if (!isValidPhone(phone)) return "Please enter a valid phone number";
  return null;
}

// ============================================================================
// Required Field Validation
// ============================================================================

/**
 * Validate required field
 */
export function validateRequired(value: string | number | null | undefined, fieldName: string): string | null {
  if (value === null || value === undefined || value === "") {
    return `${fieldName} is required`;
  }
  return null;
}

// ============================================================================
// Number Range Validation
// ============================================================================

/**
 * Validate number is within range
 */
export function isInRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

/**
 * Get range validation error message
 */
export function validateRange(
  value: number,
  min: number,
  max: number,
  fieldName: string
): string | null {
  if (value < min || value > max) {
    return `${fieldName} must be between ${min} and ${max}`;
  }
  return null;
}

// ============================================================================
// Vital Signs Validation
// ============================================================================

/**
 * Validate heart rate value
 */
export function validateHeartRate(value: number): string | null {
  if (value < 30 || value > 250) {
    return "Heart rate must be between 30 and 250 bpm";
  }
  return null;
}

/**
 * Validate oxygen level value
 */
export function validateOxygenLevel(value: number): string | null {
  if (value < 0 || value > 100) {
    return "Oxygen level must be between 0 and 100%";
  }
  return null;
}

/**
 * Validate temperature value (Celsius)
 */
export function validateTemperature(value: number): string | null {
  if (value < 30 || value > 45) {
    return "Temperature must be between 30 and 45°C";
  }
  return null;
}

// ============================================================================
// Date Validation
// ============================================================================

/**
 * Validate date is not in the future
 */
export function isNotFutureDate(date: Date): boolean {
  return date <= new Date();
}

/**
 * Validate date range
 */
export function isValidDateRange(from: Date, to: Date): boolean {
  return from < to;
}

/**
 * Get date range validation error
 */
export function validateDateRange(from: Date, to: Date): string | null {
  if (!isValidDateRange(from, to)) {
    return "End date must be after start date";
  }
  return null;
}

// ============================================================================
// File Validation
// ============================================================================

/**
 * Validate file size (in bytes)
 */
export function isValidFileSize(file: File, maxSizeInMB: number): boolean {
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  return file.size <= maxSizeInBytes;
}

/**
 * Validate file type
 */
export function isValidFileType(file: File, allowedTypes: string[]): boolean {
  return allowedTypes.includes(file.type);
}

/**
 * Get file validation error
 */
export function validateFile(
  file: File,
  maxSizeInMB: number,
  allowedTypes: string[]
): string | null {
  if (!isValidFileSize(file, maxSizeInMB)) {
    return `File size must be less than ${maxSizeInMB}MB`;
  }
  if (!isValidFileType(file, allowedTypes)) {
    return `File type must be one of: ${allowedTypes.join(", ")}`;
  }
  return null;
}

// ============================================================================
// Search Query Validation
// ============================================================================

/**
 * Validate search query (minimum length)
 */
export function validateSearchQuery(query: string, minLength: number = 2): string | null {
  if (query.length > 0 && query.length < minLength) {
    return `Search query must be at least ${minLength} characters`;
  }
  return null;
}

// ============================================================================
// Helper: Combine Multiple Validations
// ============================================================================

/**
 * Run multiple validators and return first error
 */
export function runValidators(
  ...validators: Array<() => string | null>
): string | null {
  for (const validator of validators) {
    const error = validator();
    if (error) return error;
  }
  return null;
}
