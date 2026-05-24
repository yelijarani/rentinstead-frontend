const User = require('../models/User');

exports.setTrustedStatus = async (req, res) => {
  const { id } = req.params;
  const { trusted } = req.body;

  if (typeof trusted !== 'boolean') {
    return res.status(400).json({ message: 'Trusted must be a boolean.' });
  }

  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }

  user.trusted = trusted;
  await user.save();

  res.json({ _id: user._id, name: user.name, email: user.email, trusted: user.trusted });
};
