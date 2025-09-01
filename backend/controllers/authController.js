const pg = require('../db/pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// User Login
exports.login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ msg: 'Please provide username and password' });
  }

  try {
    // Check if user exists
    const userQuery = 'SELECT * FROM users WHERE username = $1 LIMIT 1';
    const { rows } = await pg.query(userQuery, [username]);
    if (rows.length === 0) {
      return res.status(400).json({ msg: 'Invalid Credentials' });
    }
    const user = rows[0];

    // Check password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid Credentials' });
    }

    // Generate JWT Token
    const payload = {
      id: user.id,
      role: user.role,
      username: user.username,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.json({ token, role: user.role });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).send('Server Error');
  }
};
