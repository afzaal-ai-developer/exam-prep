import { NextRequest, NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

// Ensure GEMINI_API_KEY is available
const GEMINI_API_KEY = process.env.GEMINI_API_KEY

if (!GEMINI_API_KEY) {
  console.error("GEMINI_API_KEY is not set.")
  // In a real application, you might want to throw an error or handle this more gracefully.
}

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY || "")

// Define the MCQ structure for type safety
interface GeneratedMcq {
  question: string
  options: [string, string, string, string]
  correctOption: number // 0-indexed
  priority: "High" | "Medium" | "Low"
}

export async function POST(req: NextRequest) {
  if (!GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "Server error: GEMINI_API_KEY is not configured." },
      { status: 500 }
    )
  }

  try {
    const { topicTitle, topicContent } = await req.json()

    if (!topicTitle || !topicContent) {
      return NextResponse.json(
        { error: "Missing topicTitle or topicContent in request body." },
        { status: 400 }
      )
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" })

    const prompt = `
Generate a multiple-choice quiz (MCQs) in JSON format based on the following topic.
Each question should have 4 options, and you must specify the 0-indexed correct option.
Assign a priority (High, Medium, Low) to each question.
Ensure the questions are directly derived from the provided content and are suitable for a student in Class 9/10 Punjab Board curriculum.
Generate exactly 5 questions.

Topic Title: "${topicTitle}"
Topic Content:
\`\`\`
${topicContent}
\`\`\`

Example JSON Format:
[
  {
    "question": "What is the capital of France?",
    "options": ["Berlin", "Madrid", "Paris", "Rome"],
    "correctOption": 2,
    "priority": "Medium"
  }
]

Begin the JSON output directly, do not include any other text before or after the JSON array.
`

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    // Attempt to parse the JSON output from Gemini
    let generatedQuiz: GeneratedMcq[]

    try {
      const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/)
      let jsonString = text

      if (jsonMatch && jsonMatch[1]) {
        jsonString = jsonMatch[1]
      } else {
        // Fallback if no ```json block, try to find the array directly
        const firstBracket = text.indexOf('[')
        const lastBracket = text.lastIndexOf(']')
        if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
          jsonString = text.substring(firstBracket, lastBracket + 1)
        }
      }
      
      generatedQuiz = JSON.parse(jsonString)
      
      // Basic validation of the generated structure
      if (!Array.isArray(generatedQuiz) || generatedQuiz.some(q => !q.question || !Array.isArray(q.options) || q.options.length !== 4 || typeof q.correctOption !== 'number')) {
        throw new Error("Generated quiz is not in the expected format after initial parse.")
      }
    } catch (parseError: any) {
      console.error("Failed to parse Gemini's quiz response:", parseError)
      console.error("Gemini raw response:", text)
      return NextResponse.json(
        { error: "Failed to parse AI-generated quiz. Invalid format received from Gemini." },
        { status: 500 }
      )
    }

    return NextResponse.json(generatedQuiz, { status: 200 })
  } catch (error: any) {
    console.error("Error generating quiz:", error)
    return NextResponse.json(
      { error: error.message || "An unexpected error occurred during quiz generation." },
      { status: 500 }
    )
  }
}
