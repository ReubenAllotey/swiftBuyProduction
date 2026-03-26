/**
 * Map Supabase Auth errors to standardized error codes
 * ERROR_CODES (STANDARDIZED):
 * - EMAIL_ALREADY_EXISTS
 * - INVALID_CREDENTIALS
 * - USER_NOT_FOUND
 * - WEAK_PASSWORD
 * - INVALID_EMAIL
 * - MISSING_FIELDS
 * - NETWORK_ERROR
 * - UNKNOWN_ERROR
 */

export const ERROR_CODES = {
  EMAIL_ALREADY_EXISTS: 'EMAIL_ALREADY_EXISTS',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  WEAK_PASSWORD: 'WEAK_PASSWORD',
  INVALID_EMAIL: 'INVALID_EMAIL',
  MISSING_FIELDS: 'MISSING_FIELDS',
  NETWORK_ERROR: 'NETWORK_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
};

export const ERROR_MESSAGES = {
  EMAIL_ALREADY_EXISTS: 'This email is already registered. Please sign in instead.',
  INVALID_CREDENTIALS: 'Email or password is incorrect.',
  USER_NOT_FOUND: 'User not found.',
  WEAK_PASSWORD: 'Password must be at least 6 characters long.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  MISSING_FIELDS: 'Please fill in all required fields.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
};

/**
 * Map Supabase error to standardized error code
 * @param {Error} error - Supabase error
 * @returns {string} - Standardized error code
 */
export function mapSupabaseError(error) {
  if (!error) {
    return ERROR_CODES.UNKNOWN_ERROR;
  }

  const message = error.message || '';
  const code = error.code || '';

  // Network errors
  if (message.includes('fetch') || message.includes('Network') || code === 'NETWORK_ERROR') {
    return ERROR_CODES.NETWORK_ERROR;
  }

  // Email validation errors (multiple patterns)
  if (
    message.includes('invalid email') ||
    message.includes('Email address') && message.includes('invalid') ||
    code === 'invalid_email'
  ) {
    return ERROR_CODES.INVALID_EMAIL;
  }

  // Email already exists
  if (
    message.includes('already registered') ||
    message.includes('User already exists') ||
    code === 'user_already_exists'
  ) {
    return ERROR_CODES.EMAIL_ALREADY_EXISTS;
  }

  // Invalid credentials
  if (
    message.includes('Invalid login credentials') ||
    message.includes('invalid credentials') ||
    message.includes('invalid token') ||
    message.includes('jwt expired') ||
    message.includes('token has expired') ||
    code === 'invalid_credentials'
  ) {
    return ERROR_CODES.INVALID_CREDENTIALS;
  }

  // Weak password
  if (
    message.includes('password') &&
    (message.includes('too short') || message.includes('weak')) ||
    code === 'weak_password'
  ) {
    return ERROR_CODES.WEAK_PASSWORD;
  }

  // User not found
  if (message.includes('User not found') || code === 'user_not_found') {
    return ERROR_CODES.USER_NOT_FOUND;
  }

  // Missing fields
  if (
    message.includes('Missing') ||
    message.includes('required') ||
    code === 'missing_fields'
  ) {
    return ERROR_CODES.MISSING_FIELDS;
  }

  return ERROR_CODES.UNKNOWN_ERROR;
}

/**
 * Create standard error response
 * @param {string} errorCode - Standardized error code
 * @param {number} statusCode - HTTP status code
 * @returns {Object} - Formatted error response
 */
export function createErrorResponse(errorCode, statusCode = 400) {
  return {
    statusCode,
    response: {
      success: false,
      error: errorCode,
      message: ERROR_MESSAGES[errorCode] || ERROR_MESSAGES.UNKNOWN_ERROR,
    },
  };
}

/**
 * Create standard success response
 * @param {*} data - Response data
 * @param {string} message - Success message
 * @returns {Object} - Formatted success response
 */
export function createSuccessResponse(data, message = 'Success') {
  return {
    statusCode: 200,
    response: {
      success: true,
      message,
      data,
    },
  };
}

/**
 * Validate email format
 * @param {string} email - Email address
 * @returns {boolean}
 */
export function isValidEmail(email) {
  // RFC 5322 simplified regex
  const emailRegex = /^[a-zA-Z0-9._%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  
  if (!email || typeof email !== 'string') return false;
  
  const trimmed = email.trim().toLowerCase();
  
  // Check length
  if (trimmed.length > 254) return false;
  
  // Check for consecutive dots or leading/trailing dots
  if (trimmed.includes('..') || trimmed.startsWith('.') || trimmed.endsWith('.')) {
    return false;
  }
  
  // Check basic format
  if (!emailRegex.test(trimmed)) return false;
  
  // Check domain has at least 2 characters
  const [, domain] = trimmed.split('@');
  if (!domain || domain.length < 3) return false;
  
  return true;
}

/**
 * Validate password strength
 * @param {string} password - Password
 * @param {number} minLength - Minimum password length (default: 6)
 * @returns {boolean}
 */
export function isValidPassword(password, minLength = 6) {
  return password && password.length >= minLength;
}
