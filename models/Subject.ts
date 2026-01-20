import mongoose, { Schema, Document } from "mongoose"

export interface ISubject extends Document {
  name: string
  progress: number
  chapters: number
  completedChapters: number
  topics: string[]
  color: string
  lightColor: string
  textColor: string
  userId: string // To link this data to a specific Supabase user
  completedTopics: string[] // New field to track completed topic IDs
  createdAt: Date
  updatedAt: Date
}

const SubjectSchema: Schema = new Schema(
  {
    userId: { type: String, required: true, index: true }, // Foreign key from Supabase Auth
    name: { type: String, required: true },
    color: { type: String, required: true },
    lightColor: { type: String },
    textColor: { type: String },
    progress: { type: Number, default: 0 },
    chapters: { type: Number, default: 0 },
    completedChapters: { type: Number, default: 0 },
    topics: { type: [String], default: [] }, // This is an overview, actual topics are in Chapter model
    completedTopics: { type: [String], default: [] }, // Array of Topic _ids
    topicResults: [{
      topic: String,
      score: Number,
      total: Number,
      tag: String,
      date: { type: Date, default: Date.now }
    }],
  },
  {
    timestamps: true,
  },
)

// Prevent overwriting the model if it's already compiled (for hot reloading)
const Subject = mongoose.models.Subject || mongoose.model<ISubject>("Subject", SubjectSchema)

export default Subject
