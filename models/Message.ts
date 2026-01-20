import mongoose, { Schema, Document } from "mongoose"

export interface IMessage extends Document {
  userId: string
  sessionId: string // Group messages by session
  role: "user" | "assistant"
  content: string
  createdAt: Date
}

const MessageSchema: Schema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    sessionId: { type: String, required: true, index: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
  },
  {
    timestamps: true,
  },
)

const Message = mongoose.models.Message || mongoose.model<IMessage>("Message", MessageSchema)

export default Message
