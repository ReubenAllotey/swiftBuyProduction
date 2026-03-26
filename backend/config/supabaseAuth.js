import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in environment variables');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function sanitizeEmail(email) {
  return String(email || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^\w@.\-]/g, '');
}

function createTokenBoundClient(accessToken) {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}

export function extractBearerToken(authorizationHeader = '') {
  const value = String(authorizationHeader || '').trim();
  if (!value.toLowerCase().startsWith('bearer ')) {
    return '';
  }
  return value.slice(7).trim();
}

export async function signUpWithEmail(email, password, userData = {}) {
  const cleanEmail = sanitizeEmail(email);

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: {
        name: userData.name || cleanEmail.split('@')[0],
        username: userData.username || cleanEmail.split('@')[0],
        phone: userData.phone || '',
      },
    },
  });

  if (error) {
    throw error;
  }

  return data;
}

export async function signInWithEmail(email, password) {
  const cleanEmail = sanitizeEmail(email);

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (error) {
    throw error;
  }

  return data;
}

export async function sendPasswordResetEmail(email, redirectTo = '') {
  const cleanEmail = sanitizeEmail(email);
  const normalizedRedirect = String(redirectTo || '').trim();

  const options = {};
  if (normalizedRedirect) {
    options.redirectTo = normalizedRedirect;
  }

  const { data, error } = await supabase.auth.resetPasswordForEmail(cleanEmail, options);
  if (error) {
    throw error;
  }

  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user;
}

export async function updateUserMetadata(metadata) {
  const { data, error } = await supabase.auth.updateUser({
    data: metadata,
  });

  if (error) throw error;
  return data;
}

export async function getUserFromAccessToken(accessToken) {
  const token = String(accessToken || '').trim();
  if (!token) {
    return null;
  }

  const tokenClient = createTokenBoundClient(token);
  const { data, error } = await tokenClient.auth.getUser(token);
  if (error) {
    throw error;
  }

  return data.user || null;
}

export async function updatePasswordWithRecoveryTokens(accessToken, refreshToken, password) {
  const token = String(accessToken || '').trim();
  const refresh = String(refreshToken || '').trim();
  if (!token || !refresh) {
    throw new Error('Missing recovery session tokens.');
  }

  const tokenClient = createTokenBoundClient(token);
  const { error: setSessionError } = await tokenClient.auth.setSession({
    access_token: token,
    refresh_token: refresh,
  });
  if (setSessionError) {
    throw setSessionError;
  }

  const { data, error } = await tokenClient.auth.updateUser({
    password,
  });
  if (error) {
    throw error;
  }

  return data;
}

export async function signOutWithAccessToken(accessToken) {
  const token = String(accessToken || '').trim();
  if (!token) {
    return;
  }

  const tokenClient = createTokenBoundClient(token);
  const { error } = await tokenClient.auth.signOut();
  if (error) {
    throw error;
  }
}
