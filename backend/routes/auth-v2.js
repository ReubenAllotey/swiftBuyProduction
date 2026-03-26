import express from 'express';
import {
  signUpWithEmail,
  signInWithEmail,
  signOut,
  signOutWithAccessToken,
  getUserFromAccessToken,
  sendPasswordResetEmail,
  updatePasswordWithRecoveryTokens,
  extractBearerToken,
  supabase,
} from '../config/supabaseAuth.js';
import {
  mapSupabaseError,
  createErrorResponse,
  createSuccessResponse,
  isValidEmail,
  isValidPassword,
  ERROR_CODES,
} from '../utils/errorHandler.js';

const router = express.Router();

function toSafeString(value) {
  return String(value || '').trim();
}

function toNormalizedEmail(value) {
  return toSafeString(value).toLowerCase();
}

function isRedirectUrlError(error) {
  const message = String(error?.message || '').toLowerCase();
  return (
    message.includes('redirect') &&
    (message.includes('not allowed') || message.includes('invalid'))
  );
}

router.post('/register', async (req, res) => {
  try {
    let { name, email, password, confirmPassword } = req.body || {};

    if (!name || !email || !password || !confirmPassword) {
      const { statusCode, response } = createErrorResponse(ERROR_CODES.MISSING_FIELDS);
      return res.status(statusCode).json(response);
    }

    email = toNormalizedEmail(email);
    name = toSafeString(name);
    password = String(password || '').trim();
    confirmPassword = String(confirmPassword || '').trim();

    if (!isValidEmail(email)) {
      const { statusCode, response } = createErrorResponse(ERROR_CODES.INVALID_EMAIL);
      return res.status(statusCode).json(response);
    }

    if (!isValidPassword(password)) {
      const { statusCode, response } = createErrorResponse(ERROR_CODES.WEAK_PASSWORD);
      return res.status(statusCode).json(response);
    }

    if (password !== confirmPassword) {
      const { statusCode, response } = createErrorResponse(ERROR_CODES.MISSING_FIELDS);
      return res.status(statusCode).json(response);
    }

    const data = await signUpWithEmail(email, password, {
      name,
      username: email.split('@')[0],
    });

    if (data.user?.id) {
      try {
        const username = email.split('@')[0];
        await supabase
          .from('users')
          .upsert(
            {
              id: data.user.id,
              email,
              name,
              username,
              is_active: true,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'id' },
          );
      } catch (syncError) {
        console.warn('User sync to public.users failed after register:', syncError.message);
      }
    }

    const { statusCode, response } = createSuccessResponse(
      {
        user: {
          id: data.user?.id,
          email: data.user?.email,
          name,
        },
        session: data.session,
      },
      'Registration successful',
    );

    return res.status(statusCode).json(response);
  } catch (error) {
    console.error('Register error:', error.message);
    const errorCode = mapSupabaseError(error);
    const { statusCode, response } = createErrorResponse(errorCode, 400);
    return res.status(statusCode).json(response);
  }
});

router.post('/login', async (req, res) => {
  try {
    let { email, password } = req.body || {};

    if (!email || !password) {
      const { statusCode, response } = createErrorResponse(ERROR_CODES.MISSING_FIELDS);
      return res.status(statusCode).json(response);
    }

    email = toNormalizedEmail(email);
    password = String(password || '').trim();

    if (!isValidEmail(email)) {
      const { statusCode, response } = createErrorResponse(ERROR_CODES.INVALID_EMAIL);
      return res.status(statusCode).json(response);
    }

    const data = await signInWithEmail(email, password);

    const { statusCode, response } = createSuccessResponse(
      {
        user: {
          id: data.user?.id,
          email: data.user?.email,
          name: data.user?.user_metadata?.name || email.split('@')[0],
        },
        session: data.session,
      },
      'Login successful',
    );

    return res.status(statusCode).json(response);
  } catch (error) {
    console.error('Login error:', error.message);
    const errorCode = mapSupabaseError(error);
    const statusCode = errorCode === ERROR_CODES.INVALID_CREDENTIALS ? 401 : 400;
    const { response } = createErrorResponse(errorCode, statusCode);
    return res.status(statusCode).json(response);
  }
});

router.post('/logout', async (req, res) => {
  try {
    const accessToken = extractBearerToken(req.headers.authorization || '');

    if (accessToken) {
      await signOutWithAccessToken(accessToken);
    } else {
      await signOut();
    }

    const { statusCode, response } = createSuccessResponse(null, 'Logout successful');
    return res.status(statusCode).json(response);
  } catch (error) {
    console.error('Logout error:', error.message);
    const errorCode = mapSupabaseError(error);
    const { statusCode, response } = createErrorResponse(errorCode);
    return res.status(statusCode).json(response);
  }
});

router.get('/session', async (req, res) => {
  try {
    const accessToken = extractBearerToken(req.headers.authorization || '');
    if (!accessToken) {
      const { statusCode, response } = createErrorResponse(ERROR_CODES.INVALID_CREDENTIALS, 401);
      return res.status(statusCode).json(response);
    }

    const user = await getUserFromAccessToken(accessToken);
    if (!user) {
      const { statusCode, response } = createErrorResponse(ERROR_CODES.USER_NOT_FOUND, 401);
      return res.status(statusCode).json(response);
    }

    const { statusCode, response } = createSuccessResponse(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
        },
        session: {
          access_token: accessToken,
          token_type: 'bearer',
        },
      },
      'Session retrieved',
    );

    return res.status(statusCode).json(response);
  } catch (error) {
    console.error('Session error:', error.message);
    const errorCode = mapSupabaseError(error);
    const { statusCode, response } = createErrorResponse(errorCode, 401);
    return res.status(statusCode).json(response);
  }
});

router.post('/forgot-password', async (req, res) => {
  try {
    let { email, redirectTo } = req.body || {};

    if (!email) {
      const { statusCode, response } = createErrorResponse(ERROR_CODES.MISSING_FIELDS);
      return res.status(statusCode).json(response);
    }

    email = toNormalizedEmail(email);
    redirectTo = toSafeString(redirectTo);

    if (!isValidEmail(email)) {
      const { statusCode, response } = createErrorResponse(ERROR_CODES.INVALID_EMAIL);
      return res.status(statusCode).json(response);
    }

    try {
      await sendPasswordResetEmail(email, redirectTo);
    } catch (error) {
      // Fallback: if redirect URL is rejected by allowlist, let Supabase use Site URL.
      if (!redirectTo || !isRedirectUrlError(error)) {
        throw error;
      }
      await sendPasswordResetEmail(email);
    }

    const { statusCode, response } = createSuccessResponse(
      null,
      'If an account exists for this email, a password reset link has been sent.',
    );
    return res.status(statusCode).json(response);
  } catch (error) {
    console.error('Forgot password error:', error.message);
    const errorCode = mapSupabaseError(error);
    const { statusCode, response } = createErrorResponse(errorCode, 400);
    return res.status(statusCode).json(response);
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const accessToken = extractBearerToken(req.headers.authorization || '');
    let { password, confirmPassword, refreshToken } = req.body || {};

    if (!accessToken || !password || !confirmPassword || !refreshToken) {
      const { statusCode, response } = createErrorResponse(ERROR_CODES.MISSING_FIELDS);
      return res.status(statusCode).json(response);
    }

    password = String(password || '').trim();
    confirmPassword = String(confirmPassword || '').trim();
    refreshToken = String(refreshToken || '').trim();

    if (!isValidPassword(password)) {
      const { statusCode, response } = createErrorResponse(ERROR_CODES.WEAK_PASSWORD);
      return res.status(statusCode).json(response);
    }

    if (password !== confirmPassword) {
      const { statusCode, response } = createErrorResponse(ERROR_CODES.MISSING_FIELDS);
      return res.status(statusCode).json(response);
    }

    const data = await updatePasswordWithRecoveryTokens(accessToken, refreshToken, password);

    const { statusCode, response } = createSuccessResponse(
      {
        user: {
          id: data?.user?.id || null,
          email: data?.user?.email || null,
        },
      },
      'Password updated successfully.',
    );
    return res.status(statusCode).json(response);
  } catch (error) {
    console.error('Reset password error:', error.message);
    const errorCode = mapSupabaseError(error);
    const statusCode =
      errorCode === ERROR_CODES.INVALID_CREDENTIALS || errorCode === ERROR_CODES.USER_NOT_FOUND
        ? 401
        : 400;
    const { response } = createErrorResponse(errorCode, statusCode);
    return res.status(statusCode).json(response);
  }
});

export default router;
