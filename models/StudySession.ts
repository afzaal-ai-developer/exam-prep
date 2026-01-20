import mongoose, { Schema, Document } from "mongoose"

export interface IStudySession extends Document {
  userId: string // Link to Supabase user ID
  startTime: Date
  endTime?: Date // Optional, if session is still ongoing
  durationMinutes: number // Total active minutes in this session
  isOngoing: boolean // True if session hasn't ended yet
  createdAt: Date
  updatedAt: Date
}

const StudySessionSchema: Schema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date },
    durationMinutes: { type: Number, default: 0 },
    isOngoing: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  },
)

const StudySession = mongoose.models.StudySession || mongoose.model<IStudySession>("StudySession", StudySessionSchema)

export default StudySession
