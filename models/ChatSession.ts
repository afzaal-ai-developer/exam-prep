import mongoose, { Schema, Document } from "mongoose"

export interface IChatSession extends Document {
  userId: string
  courseId: string
  title: string // E.g., "Explanation of Newton's Laws"
  topicId?: string // Optional, if tied to a specific syllabus topic
  createdAt: Date
  updatedAt: Date
}

const ChatSessionSchema: Schema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    courseId: { type: String, required: true },
    title: { type: String, required: true },
    topicId: { type: String },
  },
  {
    timestamps: true,
  },
)

const ChatSession = mongoose.models.ChatSession || mongoose.model<IChatSession>("ChatSession", ChatSessionSchema)

export default ChatSession
