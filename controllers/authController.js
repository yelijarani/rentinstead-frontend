const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured in environment variables');
  }

  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

const getConfiguredAdminEmail = () => process.env.ADMIN_EMAIL?.trim().toLowerCase();
const GOOGLE_AUTH_ENABLED = false;

const isConfiguredAdminEmail = (email) => {
  const configuredEmail = getConfiguredAdminEmail();
  return Boolean(configuredEmail && email && email.toLowerCase() === configuredEmail);
};

const normalizeRole = (role, email = '') => {
  if (role === 'owner') {
    return 'owner';
  }

  if (role === 'admin' && isConfiguredAdminEmail(email)) {
    return 'admin';
  }

  return 'user';
};

const getBackendBaseUrl = (req) => {
  const configured = process.env.BACKEND_URL?.replace(/\/$/, '');
  if (configured) return configured;

  return `${req.protocol}://${req.get('host')}`;
};

const getFrontendOrigin = (req) => {
  const configured = process.env.FRONTEND_URL?.replace(/\/$/, '');
  if (configured) return configured;

  const originHeader = req.headers.origin;
  if (originHeader) return originHeader.replace(/\/$/, '');

  const referer = req.headers.referer;
  if (referer) {
    const refererUrl = new URL(referer);
    return refererUrl.origin;
  }

  return 'http://localhost:5173';
};

const getSocialProviderConfig = (provider) => {
  const normalizedProvider = provider.toLowerCase();

  if (normalizedProvider === 'google') {
    if (!GOOGLE_AUTH_ENABLED) {
      throw new Error('Google login is temporarily disabled. Please use email and password authentication.');
    }

    return {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenUrl: 'https://oauth2.googleapis.com/token',
      userInfoUrl: 'https://www.googleapis.com/oauth2/v2/userinfo',
      scope: 'openid email profile',
      responseType: 'code',
    };
  }

  if (normalizedProvider === 'github') {
    return {
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      authorizeUrl: 'https://github.com/login/oauth/authorize',
      tokenUrl: 'https://github.com/login/oauth/access_token',
      userInfoUrl: 'https://api.github.com/user',
      scope: 'read:user user:email',
      responseType: 'code',
    };
  }

  throw new Error('Unsupported social provider');
};

const isAdminGithubAuthDisabled = (provider, role) => {
  return provider.toLowerCase() === 'github' && role === 'admin';
};

const createSocialPassword = async () => {
  const randomPassword = `social-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(randomPassword, salt);
};

const buildSocialAuthUrl = (req, provider, role) => {
  const config = getSocialProviderConfig(provider);

  if (!config.clientId || !config.clientSecret) {
    throw new Error(`${provider} OAuth credentials are not configured.`);
  }

  const backendOrigin = getBackendBaseUrl(req);
  const frontendOrigin = getFrontendOrigin(req);
  const redirectUri = `${backendOrigin.replace(/\/$/, '')}/api/auth/social/callback/${provider}`;
  const state = Buffer.from(JSON.stringify({ role, frontendOrigin })).toString('base64');

  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: redirectUri,
    response_type: config.responseType,
    scope: config.scope,
    state,
  });

  if (provider === 'google') {
    params.set('prompt', 'consent');
    params.set('access_type', 'offline');
  }

  return `${config.authorizeUrl}?${params.toString()}`;
};

const postForm = async (url, body) => {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    },
    body: new URLSearchParams(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Failed to exchange social auth code');
  }

  return response.json();
};

const fetchJson = async (url, headers = {}) => {
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      ...headers,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Failed to fetch social profile');
  }

  return response.json();
};

const exchangeSocialCode = async (provider, code, redirectUri, req) => {
  const config = getSocialProviderConfig(provider);

  if (provider === 'google') {
    const data = await postForm(config.tokenUrl, {
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    });

    const profile = await fetchJson(config.userInfoUrl, {
      Authorization: `Bearer ${data.access_token}`,
    });

    return {
      id: String(profile.id),
      email: profile.email,
      name: profile.name || profile.given_name || profile.email?.split('@')[0] || 'User',
    };
  }

  const data = await postForm(config.tokenUrl, {
    code,
    client_id: config.clientId,
    client_secret: config.clientSecret,
    redirect_uri: redirectUri,
  });

  const accessToken = data.access_token;
  if (!accessToken) {
    throw new Error('GitHub did not return an access token');
  }

  const profile = await fetchJson(config.userInfoUrl, {
    Authorization: `Bearer ${accessToken}`,
    'User-Agent': 'rent-instead-of-buy',
  });

  const emailsUrl = 'https://api.github.com/user/emails';
  let email = profile.email;

  if (!email) {
    const emails = await fetchJson(emailsUrl, {
      Authorization: `Bearer ${accessToken}`,
      'User-Agent': 'rent-instead-of-buy',
    });

    const primaryEmail = Array.isArray(emails)
      ? emails.find((entry) => entry.primary && entry.verified)?.email || emails.find((entry) => entry.verified)?.email
      : null;

    email = primaryEmail;
  }

  if (!email) {
    throw new Error('GitHub did not return a verified email address');
  }

  return {
    id: String(profile.id),
    email,
    name: profile.name || profile.login || email.split('@')[0],
  };
};

const serializeAuthPayload = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  token: generateToken(user._id),
});

const buildPopupResponse = (payload, openerOrigin) => `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Authentication complete</title>
  </head>
  <body>
    <script>
      const payload = ${JSON.stringify(payload)};
      const openerOrigin = ${JSON.stringify(openerOrigin)};

      if (window.opener) {
        window.opener.postMessage({ type: 'SOCIAL_AUTH_SUCCESS', payload }, openerOrigin);
        window.close();
      } else {
        window.location.href = openerOrigin;
      }
    </script>
  </body>
</html>`;

const buildPopupError = (message, openerOrigin) => `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Authentication failed</title>
  </head>
  <body>
    <script>
      const openerOrigin = ${JSON.stringify(openerOrigin)};
      const errorMessage = ${JSON.stringify(message)};

      if (window.opener) {
        window.opener.postMessage({ type: 'SOCIAL_AUTH_ERROR', message: errorMessage }, openerOrigin);
        window.close();
      } else {
        window.location.href = ${JSON.stringify(openerOrigin)};
      }
    </script>
  </body>
</html>`;

const upsertSocialUser = async (provider, profile, role) => {
  const providerId = String(profile.id);
  const normalizedEmail = profile.email.toLowerCase();

  let user = await User.findOne({ authProvider: provider, providerId });

  if (!user) {
    user = await User.findOne({ email: normalizedEmail });
  }

  if (!user) {
    const password = await createSocialPassword();
    user = await User.create({
      name: profile.name.trim(),
      email: normalizedEmail,
      password,
      role: normalizeRole(role, normalizedEmail),
      authProvider: provider,
      providerId,
    });

    return user;
  }

  if (!user.authProvider) {
    user.authProvider = provider;
  }

  if (!user.providerId) {
    user.providerId = providerId;
  }

  if (!user.name && profile.name) {
    user.name = profile.name;
  }

  await user.save();

  return user;
};

exports.registerUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    return res.status(400).json({ message: 'Email already registered' });
  }

  const normalizedRole = normalizeRole(role, normalizedEmail);

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role: normalizedRole,
    authProvider: 'email',
  });

  res.status(201).json(serializeAuthPayload(user));
};

exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email?.trim() || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const isEmailAuthUser = !user.authProvider || user.authProvider === 'email';
  if (!isEmailAuthUser) {
    return res.status(401).json({ message: 'Use Google or GitHub to sign in to this account.' });
  }

  if (!(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  if (user.status === 'banned') {
    return res.status(403).json({ message: 'Your account has been banned. Please contact support.' });
  }

  res.json(serializeAuthPayload(user));
};

exports.firebaseAuth = async (req, res) => {
  const { provider, providerId, email, name, role } = req.body;

  if (!provider?.trim() || !providerId?.trim() || !email?.trim()) {
    return res.status(400).json({ message: 'Provider, provider id, and email are required.' });
  }

  if (provider.toLowerCase() === 'google' && !GOOGLE_AUTH_ENABLED) {
    return res.status(403).json({ message: 'Google login is temporarily disabled. Please use email and password authentication.' });
  }

  if (isAdminGithubAuthDisabled(provider, role)) {
    return res.status(403).json({ message: 'GitHub login is temporarily disabled for admin accounts. Please use email and password authentication.' });
  }

  const profile = {
    id: String(providerId),
    email: email.toLowerCase(),
    name: name?.trim() || email.split('@')[0],
  };

  const user = await upsertSocialUser(provider.toLowerCase(), profile, role);
  return res.json(serializeAuthPayload(user));
};

exports.startSocialAuth = async (req, res) => {
  try {
    const { provider } = req.params;
    const requestedRole = ((req.query.role || 'user').toString().toLowerCase());

    if (isAdminGithubAuthDisabled(provider, requestedRole)) {
      return res.status(403).send(buildPopupError('GitHub login is temporarily disabled for admin accounts. Please use email and password authentication.', getFrontendOrigin(req)));
    }

    const authUrl = buildSocialAuthUrl(req, provider, requestedRole);
    return res.redirect(authUrl);
  } catch (error) {
    const openerOrigin = getFrontendOrigin(req);
    return res.status(500).send(buildPopupError(error.message, openerOrigin));
  }
};

exports.handleSocialAuthCallback = async (req, res) => {
  try {
    const { provider } = req.params;

    if (provider === 'google' && !GOOGLE_AUTH_ENABLED) {
      return res.status(403).send(buildPopupError('Google login is temporarily disabled. Please use email and password authentication.', getFrontendOrigin(req)));
    }

    const { code, state } = req.query;

    if (!code) {
      return res.status(400).send(buildPopupError('Missing authorization code.', getFrontendOrigin(req)));
    }

    const parsedState = JSON.parse(Buffer.from(state, 'base64').toString('utf8'));

    if (isAdminGithubAuthDisabled(provider, parsedState.role)) {
      return res.status(403).send(buildPopupError('GitHub login is temporarily disabled for admin accounts. Please use email and password authentication.', getFrontendOrigin(req)));
    }

    const redirectUri = `${getBackendBaseUrl(req).replace(/\/$/, '')}/api/auth/social/callback/${provider}`;
    const profile = await exchangeSocialCode(provider, code, redirectUri, req);
    const user = await upsertSocialUser(provider, profile, parsedState.role);
    const payload = serializeAuthPayload(user);

    return res.send(buildPopupResponse(payload, parsedState.frontendOrigin || getFrontendOrigin(req)));
  } catch (error) {
    return res.status(500).send(buildPopupError(error.message, getFrontendOrigin(req)));
  }
};

exports.getCurrentUser = async (req, res) => {
  const user = await User.findById(req.user.id).select('-password');
  res.json(user);
};
