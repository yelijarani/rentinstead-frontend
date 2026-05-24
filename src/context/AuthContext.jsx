import { createContext, useContext, useEffect, useState } from 'react';
import { GoogleAuthProvider, GithubAuthProvider, signInWithPopup } from 'firebase/auth';
import { API, setAuthToken } from '../services/api';
import { firebaseAuth, firebaseEnabled } from '../lib/firebase';
import { normalizeRole } from '../utils/roleUtils';

const AuthContext = createContext();
const GOOGLE_AUTH_ENABLED = false;

const normalizeAuthData = (data) => ({
  ...data,
  role: normalizeRole(data?.role),
});

const getApiBaseUrl = () => {
  const baseURL = API.defaults.baseURL || 'http://localhost:5000/api';
  return baseURL.replace(/\/$/, '');
};

const getSocialRole = (role) => {
  if (role === 'owner' || role === 'admin') {
    return role;
  }

  return 'user';
};

const getPopupOrigin = () => {
  try {
    return new URL(getApiBaseUrl()).origin;
  } catch {
    return window.location.origin;
  }
};

const getFirebaseProvider = (provider) => {
  const normalizedProvider = provider.toLowerCase();

  if (normalizedProvider === 'google') {
    const googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });
    return googleProvider;
  }

  if (normalizedProvider === 'github') {
    const githubProvider = new GithubAuthProvider();
    githubProvider.addScope('read:user');
    githubProvider.addScope('user:email');
    return githubProvider;
  }

  throw new Error('Unsupported social provider');
};

const isAdminGithubAuthDisabled = (provider, role) => {
  return provider.toLowerCase() === 'github' && getSocialRole(role) === 'admin';
};

export const AuthProvider = ({ children }) => {
  const storedUser = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
  const storedToken = typeof window !== 'undefined' ? localStorage.getItem('token') || sessionStorage.getItem('token') : null;
  const [user, setUser] = useState(storedUser ? normalizeAuthData(JSON.parse(storedUser)) : null);
  const [token, setToken] = useState(storedToken);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      setAuthToken(token);
      if (!user) {
        const stored = localStorage.getItem('user') || sessionStorage.getItem('user');
        if (stored) {
          setUser(normalizeAuthData(JSON.parse(stored)));
        }
      }
    } else {
      setAuthToken(null);
    }
  }, [token, user]);

  useEffect(() => {
    if (!token) {
      return;
    }

    let active = true;

    const validateStoredToken = async () => {
      try {
        const { data } = await API.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
        if (!active) return;

        const normalized = normalizeAuthData(data);
        setUser(normalized);
        persistUser(normalized);
      } catch {
        if (!active) return;
        logout();
      }
    };

    validateStoredToken();

    return () => {
      active = false;
    };
  }, [token]);

  const persistAuth = (authData) => {
    const normalized = normalizeAuthData(authData);
    const payload = JSON.stringify(normalized);
    localStorage.setItem('token', normalized.token);
    localStorage.setItem('user', payload);
    sessionStorage.setItem('token', normalized.token);
    sessionStorage.setItem('user', payload);
  };

  const persistUser = (userData) => {
    const normalized = normalizeAuthData(userData);
    const payload = JSON.stringify(normalized);
    localStorage.setItem('user', payload);
    sessionStorage.setItem('user', payload);
  };

  const clearAuthStorage = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
  };

  const getErrorMessage = (error) => {
    return error?.response?.data?.message || error?.message || 'Something went wrong. Please try again.';
  };

  const setAuthState = (authData) => {
    const normalized = normalizeAuthData(authData);
    persistAuth(normalized);
    setToken(normalized.token);
    setUser(normalized);
    setAuthToken(normalized.token);
    return normalized;
  };

  const login = async (credentials) => {
    setLoading(true);
    try {
      const { data } = await API.post('/auth/login', credentials);
      return setAuthState(data);
    } catch (error) {
      throw new Error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const register = async (values) => {
    setLoading(true);
    try {
      const { data } = await API.post('/auth/register', values);
      return setAuthState(data);
    } catch (error) {
      throw new Error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const syncFirebaseUser = async (provider, role = 'user') => {
    if (!GOOGLE_AUTH_ENABLED && provider.toLowerCase() === 'google') {
      throw new Error('Google login is temporarily disabled. Please use email and password authentication.');
    }

    if (isAdminGithubAuthDisabled(provider, role)) {
      throw new Error('GitHub login is temporarily disabled for admin accounts. Please use email and password authentication.');
    }

    if (!firebaseEnabled || !firebaseAuth) {
      throw new Error('Firebase authentication is not configured.');
    }

    const firebaseProvider = getFirebaseProvider(provider);
    const result = await signInWithPopup(firebaseAuth, firebaseProvider);
    const profile = result?.user;

    if (!profile?.email) {
      throw new Error('Firebase did not return an email address.');
    }

    const { data } = await API.post('/auth/firebase', {
      provider: provider.toLowerCase(),
      providerId: profile.uid,
      email: profile.email,
      name: profile.displayName || profile.email.split('@')[0],
      role: getSocialRole(role),
    });

    return setAuthState(data);
  };

  const startLegacySocialAuth = async (provider, role = 'user') => {
    if (!GOOGLE_AUTH_ENABLED && provider.toLowerCase() === 'google') {
      throw new Error('Google login is temporarily disabled. Please use email and password authentication.');
    }

    if (isAdminGithubAuthDisabled(provider, role)) {
      throw new Error('GitHub login is temporarily disabled for admin accounts. Please use email and password authentication.');
    }

    const normalizedProvider = provider.toLowerCase();
    const normalizedRole = getSocialRole(role);
    const expectedOrigin = window.location.origin;
    const popupOrigin = getPopupOrigin();

    return new Promise((resolve, reject) => {
      const popup = window.open(
        `${getApiBaseUrl()}/auth/social/${normalizedProvider}?role=${encodeURIComponent(normalizedRole)}`,
        'social-auth-popup',
        'width=640,height=760,top=120,left=200'
      );

      if (!popup) {
        reject(new Error('Popup blocked. Please allow popups and try again.'));
        return;
      }

      const cleanup = () => {
        clearInterval(pollTimer);
        window.removeEventListener('message', handleMessage);
        if (!popup.closed) {
          popup.close();
        }
      };

      const handleMessage = (event) => {
        if (event.origin !== expectedOrigin && event.origin !== popupOrigin) {
          return;
        }

        if (event.data?.type === 'SOCIAL_AUTH_SUCCESS') {
          const normalized = normalizeAuthData(event.data.payload);
          persistAuth(normalized);
          setToken(normalized.token);
          setUser(normalized);
          setAuthToken(normalized.token);
          cleanup();
          resolve(normalized);
          return;
        }

        if (event.data?.type === 'SOCIAL_AUTH_ERROR') {
          cleanup();
          reject(new Error(event.data.message || 'Social authentication failed.'));
        }
      };

      const pollTimer = window.setInterval(() => {
        if (popup.closed) {
          cleanup();
          reject(new Error('Social authentication was cancelled.'));
        }
      }, 500);

      window.addEventListener('message', handleMessage);
    });
  };

  const startSocialAuth = async (provider, role = 'user') => {
    setLoading(true);
    try {
      if (firebaseEnabled) {
        return await syncFirebaseUser(provider, role);
      }

      return await startLegacySocialAuth(provider, role);
    } catch (error) {
      throw new Error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    clearAuthStorage();
    setToken(null);
    setUser(null);
    setAuthToken(null);
  };

  const getMe = async () => {
    if (!token) return null;
    try {
      const { data } = await API.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
      const normalized = normalizeAuthData(data);
      setUser(normalized);
      persistUser(normalized);
      return normalized;
    } catch (error) {
      return null;
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, startSocialAuth, logout, getMe }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
