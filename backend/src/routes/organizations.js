const express = require('express');
const Organization = require('../models/Organization');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get all organizations (Public for signup, or Super Admin)
router.get('/', async (req, res) => {
  try {
    const orgs = await Organization.find().sort({ createdAt: -1 });
    res.json(orgs);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create organization (Super Admin only)
router.post('/', authenticate, requireRole(['SUPER_ADMIN']), async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });

    const existing = await Organization.findOne({ name });
    if (existing) return res.status(400).json({ message: 'Organization already exists' });

    const org = new Organization({ name });
    await org.save();
    res.status(201).json(org);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
