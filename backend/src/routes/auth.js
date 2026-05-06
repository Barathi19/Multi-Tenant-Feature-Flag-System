const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Organization = require('../models/Organization');

const router = express.Router();

// Super Admin Login
router.post('/super-admin/login', (req, res) => {
  const { username, password } = req.body;
  if (
    username === process.env.SUPER_ADMIN_USERNAME &&
    password === process.env.SUPER_ADMIN_PASSWORD
  ) {
    const token = jwt.sign({ role: 'SUPER_ADMIN' }, process.env.JWT_SECRET, { expiresIn: '1d' });
    return res.json({ token, role: 'SUPER_ADMIN' });
  }
  return res.status(401).json({ message: 'Invalid credentials' });
});

// Admin Signup
router.post('/admin/signup', async (req, res) => {
  try {
    const { username, password, organizationId } = req.body;
    const existingUser = await User.findOne({ username });
    if (existingUser) return res.status(400).json({ message: 'Username already exists' });

    const isOrganizationExist = await Organization.findById(organizationId);
    if (!isOrganizationExist) return res.status(400).json({ message: "Organization does not exist, contact Admin." })

    const passwordHash = await bcrypt.hash(password, 10);
    const user = new User({
      username,
      passwordHash,
      organizationId,
      role: 'ORG_ADMIN'
    });
    await user.save();
    res.status(201).json({ message: 'Admin created successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// User Signup
router.post('/user/signup', async (req, res) => {
  try {
    const { username, password, organizationId } = req.body;
    const existingUser = await User.findOne({ username });
    if (existingUser) return res.status(400).json({ message: 'Username already exists' });
    
    const isOrganizationExist = await Organization.findById(organizationId);
    if (!isOrganizationExist) return res.status(400).json({ message: "Organization does not exist, contact Admin." })


    const passwordHash = await bcrypt.hash(password, 10);
    const user = new User({
      username,
      passwordHash,
      organizationId,
      role: 'END_USER'
    });
    await user.save();
    res.status(201).json({ message: 'User created successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// General Login (for Admin and User)
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { userId: user._id, role: user.role, organizationId: user.organizationId },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );
    res.json({ token, role: user.role, organizationId: user.organizationId });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
