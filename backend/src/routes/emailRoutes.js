const express = require('express');
const router = express.Router();
const emailService = require('../services/emailService');

// POST /api/email/send
router.post('/send', async (req, res) => {
  try {
    const { to, subject, text } = req.body;
    await emailService.sendMail({ to, subject, text });
    res.json({ status: 'sent' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/email/fetch (manual trigger to fetch new emails)
router.post('/fetch', async (req, res) => {
  try {
    const messages = await emailService.fetchNewEmails();
    res.json({ messages });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
