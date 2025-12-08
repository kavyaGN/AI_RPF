const express = require('express');
const router = express.Router();

let vendors = [];

// GET all vendors
router.get('/', (req, res) => {
  res.json(vendors);
});

// POST add vendor
router.post('/', (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: "Name and email required" });
  }

  const vendor = { id: Date.now(), name, email };
  vendors.push(vendor);

  res.json({ message: "Vendor added", vendor });
});

module.exports = router;
