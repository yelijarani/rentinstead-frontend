const admin = (req, res, next) => {
  const configuredAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (
    req.user &&
    req.user.role === 'admin' &&
    (!configuredAdminEmail || req.user.email?.toLowerCase() === configuredAdminEmail)
  ) {
    next();
    return;
  }

  res.status(403).json({ message: 'Not authorized as the configured admin' });
};

module.exports = admin;
