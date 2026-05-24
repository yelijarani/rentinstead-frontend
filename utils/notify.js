// Simple notification utilities (placeholders).
// Replace with real email/SMS integrations (nodemailer, Twilio) as needed.

exports.notifyOwner = (ownerIdOrEmail, message) => {
  // ownerIdOrEmail may be an ObjectId or email; try to console.log for now
  console.log('[notifyOwner]', ownerIdOrEmail, message);
};

exports.notifyRenter = (renterEmail, message) => {
  console.log('[notifyRenter]', renterEmail, message);
};
