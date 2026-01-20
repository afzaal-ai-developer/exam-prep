import mongoose, { Schema, Document } from "mongoose"

export interface IMcq {
  question: string
  options: string[]
  correctOption: number
  priority: "High" | "Medium" | "Low"
}

export interface ITest extends Document {
  courseId: mongoose.Types.ObjectId
  chapterId: mongoose.Types.ObjectId
  topicId?: mongoose.Types.ObjectId
  title: string
  priority: "High" | "Medium" | "Low"
  mcqs: IMcq[]
  createdAt: Date
  updatedAt: Date
}

const TestSchema: Schema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    chapterId: { type: Schema.Types.ObjectId, ref: "Chapter", required: true, index: true },
    topicId: { type: Schema.Types.ObjectId, required: false },
    title: { type: String, required: true },
    priority: { 
      type: String, 
      enum: ["High", "Medium", "Low"],
      default: "Medium"
    },
    mcqs: [
      {
        question: { type: String, required: true },
        options: { type: [String], required: true }, // Array of 4 strings
        correctOption: { type: Number, required: true }, // 0-3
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

const Test = mongoose.models.Test || mongoose.model<ITest>("Test", TestSchema)

export default Test
