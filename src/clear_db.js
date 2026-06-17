const mongoose = require("mongoose");
const Prisoner = require("./models/prisoner.model"); // Trỏ đúng đường dẫn model của bạn
require("dotenv").config();

mongoose
  .connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log("Đã kết nối Database...");

    // Thực thi lệnh xóa
    await Prisoner.deleteMany({});

    console.log("✅ Đã xóa sạch toàn bộ dữ liệu phạm nhân!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Lỗi kết nối:", err);
    process.exit(1);
  });
