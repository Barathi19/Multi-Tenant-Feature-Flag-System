const express = require('express');
const FeatureFlag = require('../models/FeatureFlag');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get flags (For Admin)
router.get('/', authenticate, requireRole(['ORG_ADMIN']), async (req, res) => {
  try {
    const flags = await FeatureFlag.find({ organizationId: req.user.organizationId });
    res.json(flags);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new flag
router.post('/', authenticate, requireRole(['ORG_ADMIN']), async (req, res) => {
  try {
    const { key, enabled } = req.body;
    const existing = await FeatureFlag.findOne({ organizationId: req.user.organizationId, key });
    if (existing) return res.status(400).json({ message: 'Flag key already exists' });

    const flag = new FeatureFlag({
      organizationId: req.user.organizationId,
      key,
      enabled: enabled || false,
    });
    await flag.save();
    res.status(201).json(flag);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update a flag
router.put('/:id', authenticate, requireRole(['ORG_ADMIN']), async (req, res) => {
  try {
    const { enabled } = req.body;
    const flag = await FeatureFlag.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user.organizationId },
      { enabled },
      { new: true }
    );
    if (!flag) return res.status(404).json({ message: 'Flag not found' });
    res.json(flag);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a flag
router.delete('/:id', authenticate, requireRole(['ORG_ADMIN']), async (req, res) => {
  try {
    const flag = await FeatureFlag.findOneAndDelete({ _id: req.params.id, organizationId: req.user.organizationId });
    if (!flag) return res.status(404).json({ message: 'Flag not found' });
    res.json({ message: 'Flag deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// End user check flag
router.get('/check/:key', authenticate, requireRole(['END_USER', 'ORG_ADMIN']), async (req, res) => {
  try {
    const flag = await FeatureFlag.findOne({ organizationId: req.user.organizationId, key: req.params.key });
    if (!flag) {
      return res.json({ enabled: false, message: 'Flag not found, defaulting to false' });
    }
    res.json({ enabled: flag.enabled });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
