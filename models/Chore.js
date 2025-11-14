import mongoose from 'mongoose';

const choreSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: [3, 'The name must be between 3–80 characters'],
      maxlength: [80, 'The name must be between 3–80 characters'],
      unique: true, // <-- this is what triggers the duplicate key error
    },
    room: {
      type: String,
      enum: ['Kitchen', 'Living Room', 'Bathroom', 'Bedroom', 'Garage', 'Yard', 'Other'],
      default: 'Other',
      required: true,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      required: true,
    },
    assignee: { type: String, trim: true },
    deadline: { type: Date },
    notes: { type: String },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.Chore || mongoose.model('Chore', choreSchema);