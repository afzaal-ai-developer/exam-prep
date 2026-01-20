import mongoose, { Schema, Document } from "mongoose"

export interface ITopic {
  _id?: string
  title: string
  content: string // The explanation (Markdown or Text)
  priority: "High" | "Medium" | "Low"
}

export interface IChapter extends Document {
  courseId: mongoose.Types.ObjectId
  title: string
  order: number
  totalMarks: number
  subjectiveMarks: number
  objectiveMarks: number
  summary: string
  context: string
  priority: "High" | "Medium" | "Low"
  topics: ITopic[]
  createdAt: Date
  updatedAt: Date
}

const ChapterSchema: Schema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    title: { type: String, required: true },
    order: { type: Number, default: 0 },
    totalMarks: { type: Number, default: 0 },
    subjectiveMarks: { type: Number, default: 0 },
    objectiveMarks: { type: Number, default: 0 },
    summary: { type: String, default: "" },
    context: { type: String, default: "" },
    priority: { 
      type: String, 
      enum: ["High", "Medium", "Low"],
      default: "Medium"
    },
    topics: [
      {
        title: { type: String, required: true },
        content: { type: String, default: "" },
        priority: { 
          type: String, 
          enum: ["High", "Medium", "Low"],
          default: "Medium"
        },
      },
    ],
  },
  {
    timestamps: true,
  },
)

const Chapter = mongoose.models.Chapter || mongoose.model<IChapter>("Chapter", ChapterSchema)

export default Chapter
