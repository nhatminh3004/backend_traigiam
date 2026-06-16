require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const prisonerRoutes = require("./routes/prisoner.routes");
const roomRoutes = require("./routes/room.routes");
const statsRoutes = require("./routes/stats.routes");

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
app.use(express.json());

// Routes
app.use("/api/prisoners", prisonerRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/stats", statsRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route không tồn tại" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Lỗi server", error: err.message });
});

// Connect MongoDB & Start server
const PORT = process.env.PORT || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://minh_user:wN591XqxF4rbpAJZ@traigiam.i6ec5pt.mongodb.net/";

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("✅ MongoDB đã kết nối:", MONGODB_URI);
    app.listen(PORT, () => {
      console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Lỗi kết nối MongoDB:", err.message);
    process.exit(1);
  });
