const express = require('express');
const router = express.Router();
const { VALID_ROOMS, ALL_ZONES } = require('../models/prisoner.model');

// GET /api/rooms — cấu trúc tất cả khu/buồng
router.get('/', (req, res) => {
  res.json({ zones: ALL_ZONES, rooms: VALID_ROOMS });
});

// GET /api/rooms/:zone — buồng theo khu
router.get('/:zone', (req, res) => {
  const zone = req.params.zone.toUpperCase();
  if (!VALID_ROOMS[zone]) {
    return res.status(404).json({ message: `Khu ${zone} không tồn tại` });
  }
  res.json({ zone, rooms: VALID_ROOMS[zone] });
});

module.exports = router;
