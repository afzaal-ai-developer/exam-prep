import mongoose, { Schema, Document } from "mongoose"

export interface ITestResult extends Document {
  userId: string
  testId: mongoose.Types.ObjectId
  score: number
  totalQuestions: number
  correctAnswers: number
  answers: {
    questionId: string // Using the question text or index for now if no specific ID on subdoc
    selectedOption: number
    isCorrect: boolean
  }[]
  createdAt: Date
}

const TestResultSchema: Schema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    testId: { type: Schema.Types.ObjectId, ref: "Test", required: true },
    score: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    correctAnswers: { type: Number, required: true },
    answers: [
      {
        questionId: { type: String }, // Can be index or question text hash
        selectedOption: { type: Number },
        isCorrect: { type: Boolean },
      },
    ],
  },
  {
    timestamps: true,
  },
)

const TestResult = mongoose.models.TestResult || mongoose.model<ITestResult>("TestResult", TestResultSchema)

export default TestResult
