const Prisoner = require("../models/prisoner.model");

// GET /api/prisoners — lấy danh sách có filter & search
exports.getAll = async (req, res) => {
  try {
    const { zone, room, search, page = 1, limit = 100 } = req.query;
    const filter = { isActive: true };

    if (zone) filter.zone = zone;
    if (room) filter.room = room;
    if (search) filter.fullName = { $regex: search, $options: "i" };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [prisoners, total] = await Promise.all([
      Prisoner.find(filter)
        .sort({ zone: 1, room: 1, fullName: 1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Prisoner.countDocuments(filter),
    ]);

    res.json({
      prisoners,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/prisoners/:id
exports.getOne = async (req, res) => {
  try {
    const prisoner = await Prisoner.findById(req.params.id);
    if (!prisoner)
      return res.status(404).json({ message: "Không tìm thấy phạm nhân" });
    res.json(prisoner);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/prisoners
exports.create = async (req, res) => {
  try {
    const {
      fullName,
      zone,
      room,
      dateOfBirth,
      idNumber,
      crime,
      sentenceYears,
      admissionDate,
      notes,
      status,
      ta,
      ts,
      nationality,
    } = req.body;
    // Validate zone/room match
    const { VALID_ROOMS } = require("../models/prisoner.model");
    if (!VALID_ROOMS[zone] || !VALID_ROOMS[zone].includes(room)) {
      return res
        .status(400)
        .json({ message: `Buồng ${room} không thuộc Khu ${zone}` });
    }

    const prisoner = new Prisoner({
      fullName,
      zone,
      room,
      dateOfBirth,
      idNumber,
      crime,
      sentenceYears,
      admissionDate,
      notes,
      status,
      ta,
      ts,
      nationality,
    });
    await prisoner.save();
    res.status(201).json(prisoner);
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/prisoners/:id
exports.update = async (req, res) => {
  try {
    const {
      fullName,
      zone,
      room,
      dateOfBirth,
      idNumber,
      crime,
      sentenceYears,
      admissionDate,
      notes,
      status,
      ta,
      ts,
      nationality,
    } = req.body;

    if (zone && room) {
      const { VALID_ROOMS } = require("../models/prisoner.model");
      if (!VALID_ROOMS[zone] || !VALID_ROOMS[zone].includes(room)) {
        return res
          .status(400)
          .json({ message: `Buồng ${room} không thuộc Khu ${zone}` });
      }
    }

    const prisoner = await Prisoner.findByIdAndUpdate(
      req.params.id,
      {
        fullName,
        zone,
        room,
        dateOfBirth,
        idNumber,
        crime,
        sentenceYears,
        admissionDate,
        notes,
        status,
        ta,
        ts,
        nationality,
      },
      { new: true, runValidators: true },
    );

    if (!prisoner)
      return res.status(404).json({ message: "Không tìm thấy phạm nhân" });
    res.json(prisoner);
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/prisoners/:id (soft delete)
exports.remove = async (req, res) => {
  try {
    const prisoner = await Prisoner.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );
    if (!prisoner)
      return res.status(404).json({ message: "Không tìm thấy phạm nhân" });
    res.json({ message: "Đã xóa phạm nhân", prisoner });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/prisoners/room/:room — danh sách theo buồng
exports.getByRoom = async (req, res) => {
  try {
    const prisoners = await Prisoner.find({
      room: req.params.room,
      isActive: true,
    }).sort({ fullName: 1 });
    res.json(prisoners);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
