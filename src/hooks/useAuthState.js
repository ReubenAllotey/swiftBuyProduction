/**
 * Frontend Auth Hook
 * Manages authentication state with loading, success, and error states
 */

const ERROR_CODE_MESSAGES = {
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
 * Create auth hooks state management
 * Returns object with all auth functions and state
 */
export function createAuthState() {
  return {
    // State
    user: null,
    status: 'idle', // idle | loading | success | error
    error: null,
    message: null,

    // Methods
    setLoading() {
      this.status = 'loading';
      this.error = null;
      this.message = null;
    },

    setSuccess(message = 'Success', user = null) {
      this.status = 'success';
      this.error = null;
      this.message = message;
      if (user) {
        this.user = user;
      }
      // Auto clear status after 3 seconds
      setTimeout(() => {
        this.status = 'idle';
        this.message = null;
      }, 3000);
    },

    setError(errorCode) {
      this.status = 'error';
      this.error = errorCode;
      this.message = ERROR_CODE_MESSAGES[errorCode] || ERROR_CODE_MESSAGES.UNKNOWN_ERROR;
    },

    clearError() {
      this.error = null;
      this.message = null;
      this.status = 'idle';
    },

    reset() {
      this.user = null;
      this.status = 'idle';
      this.error = null;
      this.message = null;
    },

    isLoading() {
      return this.status === 'loading';
    },

    hasError() {
      return this.status === 'error';
    },

    getErrorMessage() {
      return this.message || ERROR_CODE_MESSAGES.UNKNOWN_ERROR;
    },
  };
}
