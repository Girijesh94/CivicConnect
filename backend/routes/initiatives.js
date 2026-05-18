const express = require('express');
const Initiative = require('../models/Initiative');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all initiatives
router.get('/', async (req, res) => {
  try {
    const initiatives = await Initiative.find().populate('creator', 'name avatar').sort({ createdAt: -1 });
    res.json(initiatives);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Get single initiative
router.get('/:id', async (req, res) => {
  try {
    const initiative = await Initiative.findById(req.params.id)
      .populate('creator', 'name avatar')
      .populate('participants', 'name avatar');
    if (!initiative) return res.status(404).json({ message: 'Initiative not found' });
    res.json(initiative);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Create initiative
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, category, location, date, volunteersNeeded } = req.body;
    
    const newInitiative = new Initiative({
      title,
      description,
      category,
      location,
      date,
      volunteersNeeded,
      creator: req.user.id
    });

    const initiative = await newInitiative.save();
    res.json(initiative);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Join initiative
router.post('/:id/join', auth, async (req, res) => {
  try {
    const initiative = await Initiative.findById(req.params.id);
    if (!initiative) return res.status(404).json({ message: 'Initiative not found' });

    // Check if already joined
    if (initiative.participants.includes(req.user.id)) {
      return res.status(400).json({ message: 'Already joined this initiative' });
    }

    initiative.participants.push(req.user.id);
    await initiative.save();
    
    res.json(initiative);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
