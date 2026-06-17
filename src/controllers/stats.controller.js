const Prisoner = require("../models/prisoner.model");
const { VALID_ROOMS } = require("../models/prisoner.model");

// GET /api/stats — thống kê tổng quan
exports.getStats = async (req, res) => {
  try {
    // Tổng phạm nhân
    const total = await Prisoner.countDocuments({ isActive: true });

    // Theo khu
    const byZone = await Prisoner.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$zone", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    // Theo buồng
    const byRoom = await Prisoner.aggregate([
      { $match: { isActive: true } },
      {
        $group: { _id: "$room", zone: { $first: "$zone" }, count: { $sum: 1 } },
      },
      { $sort: { zone: 1, _id: 1 } },
    ]);

    // Số buồng có người
    const occupiedRooms = byRoom.length;
    const totalRooms = Object.values(VALID_ROOMS).reduce(
      (sum, rooms) => sum + rooms.length,
      0,
    );

    // Top buồng đông nhất
    const topRooms = [...byRoom].sort((a, b) => b.count - a.count).slice(0, 5);
    // Thêm đoạn này vào trước res.json(...) trong exports.getStats
    const statsByStatus = await Prisoner.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const statusCounts = statsByStatus.reduce(
      (acc, curr) => ({ ...acc, [curr._id]: curr.count }),
      {},
    );

    // Whitelist quốc tịch nước ngoài thực sự
    const FOREIGN_NATIONALITIES = [
      "Trung quốc",
      "Trung Quốc",
      "trung quốc",
      "Hàn quốc",
      "Hàn Quốc",
      "hàn quốc",
      "Mỹ",
      "USA",
      "Đài loan",
      "Đài Loan",
      "Nigrêria",
      "Nigeria",
      "Lào",
      "Campuchia",
      "campuchia",
      "Nhật",
      "Nhật Bản",
    ];
    const foreignerCount = await Prisoner.countDocuments({
      isActive: true,
      nationality: { $in: FOREIGN_NATIONALITIES },
    });

    // Cập nhật lại res.json:
    res.json({
      total,
      occupiedRooms,
      totalRooms,
      emptyRooms: totalRooms - occupiedRooms,
      tamGiam: statusCounts["Tạm giam"] || 0,
      tamGiu: statusCounts["Tạm giữ"] || 0,
      nuocNgoai: foreignerCount,
      byZone: byZone.reduce((acc, z) => ({ ...acc, [z._id]: z.count }), {}),
      byRoom: byRoom.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), {}),
      topRooms,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
