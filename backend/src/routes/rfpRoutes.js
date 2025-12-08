const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');

// POST /api/rfp/generate
router.post('/generate', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'text required' });

    const structured = await aiService.generateRFPStructure(text);
    // In a full app: save to DB here. For starter, return structure.
    res.json({ structured });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET placeholder for comparison (will accept rfpId in real app)
router.post('/:id/compare', async (req, res) => {
  try {
    const { proposals } = req.body; // frontend can send collected proposals
    const result = await aiService.compareProposals(proposals);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
