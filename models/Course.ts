import mongoose, { Schema, Document } from "mongoose"

export interface ICourse extends Document {
  title: string
  description: string
  icon: string // Store the icon name string (e.g., "Atom")
  color: string
  topics: string[]
  totalChapters: number
  totalMarks: number
  subjectiveMarks: number
  objectiveMarks: number
  price: number // Optional, if you want to sell them
  isPublished: boolean
  createdAt: Date
  updatedAt: Date
  aiVoiceAgentConfig?: string
}

const CourseSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    icon: { type: String, default: "BookOpen" },
    color: { type: String, default: "bg-blue-500" }, // Default color
    topics: { type: [String], default: [] },
    totalChapters: { type: Number, default: 0 },
    totalMarks: { type: Number, default: 100 },
    subjectiveMarks: { type: Number, default: 0 },
    objectiveMarks: { type: Number, default: 0 },
    price: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: false },
    classLevel: { type: String, enum: ["9th", "10th"], required: true, default: "9th" },
    aiVoiceAgentConfig: { type: String }, // Stores the embed URL or code for the AI voice agent
  },
  {
    timestamps: true,
  },
)

// Force re-compilation of the model to ensure new schema fields are picked up during hot-reloads
if (process.env.NODE_ENV === "development" && mongoose.models.Course) {
  delete mongoose.models.Course
}

const Course = mongoose.models.Course || mongoose.model<ICourse>("Course", CourseSchema)

export default Course
