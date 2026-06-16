const mongoose = require("mongoose");

// Danh sách buồng hợp lệ
const VALID_ROOMS = {
  D: Array.from({ length: 7 }, (_, i) => `D${i + 1}`),
  C: Array.from({ length: 16 }, (_, i) => `C${i + 1}`),
  B: Array.from({ length: 16 }, (_, i) => `B${i + 1}`),
  A: Array.from({ length: 16 }, (_, i) => `A${i + 1}`),
};

const ALL_ROOMS = Object.values(VALID_ROOMS).flat();
const ALL_ZONES = ["A", "B", "C", "D"];

const prisonerSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Tên phạm nhân là bắt buộc"],
      trim: true,
      maxlength: [100, "Tên không được vượt quá 100 ký tự"],
    },
    zone: {
      type: String,
      required: [true, "Khu là bắt buộc"],
      enum: { values: ALL_ZONES, message: "Khu không hợp lệ (A, B, C, D)" },
    },
    room: {
      type: String,
      required: [true, "Buồng là bắt buộc"],
      validate: {
        validator: (v) => ALL_ROOMS.includes(v),
        message: (props) => `Buồng "${props.value}" không hợp lệ`,
      },
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    idNumber: {
      type: String,
      trim: true,
      default: "",
    },
    crime: {
      type: String,
      trim: true,
      default: "",
    },
    // Thêm đoạn này vào bên trong prisonerSchema, dưới trường "crime"
    status: {
      type: String,
      enum: ["Tạm giữ", "Tạm giam", "Phạm nhân"],
      default: "Tạm giam",
    },
    ta: {
      // Tiền án
      type: Number,
      min: 0,
      default: 0,
    },
    ts: {
      // Tiền sự
      type: Number,
      min: 0,
      default: 0,
    },
    nationality: {
      // Quốc tịch để lọc người nước ngoài
      type: String,
      trim: true,
      default: "Việt Nam",
    },
    sentenceYears: {
      type: Number,
      min: 0,
      default: null,
    },
    admissionDate: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Virtual: số phòng giam
prisonerSchema.virtual("roomLabel").get(function () {
  return `Khu ${this.zone} - Buồng ${this.room}`;
});

// Index
prisonerSchema.index({ zone: 1, room: 1 });
prisonerSchema.index({ fullName: "text" });

const Prisoner = mongoose.model("Prisoner", prisonerSchema);

module.exports = Prisoner;
module.exports.VALID_ROOMS = VALID_ROOMS;
module.exports.ALL_ZONES = ALL_ZONES;
