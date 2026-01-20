import { GoogleGenerativeAI } from "@google/generative-ai"
import connectDB from "@/lib/mongodb"
import Message from "@/models/Message"
import ChatSession from "@/models/ChatSession"
import { createClient } from "@/lib/supabase/server"

// Initialize Google Generative AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "")

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 })
    }

    await connectDB()

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY is not set")
      return new Response(JSON.stringify({ error: "API key not configured" }), { status: 500, headers: { 'Content-Type': 'application/json' } })
    }

    let { message, topicTitle, topicContent, courseContext, sessionId, courseId } = await req.json()

    // 1. Handle Session Management
    if (!sessionId && topicTitle) {
        // Create a new session for this topic
        const session = await ChatSession.create({
            userId: user.id,
            courseId: courseId || "unknown", // Fallback if not provided
            title: topicTitle,
            topicId: topicTitle // Using title as ID for now, can be specific ID if avail
        })
        sessionId = session._id.toString()
    } else if (!sessionId) {
        // Generic session if no topic selected (shouldn't happen with current UI flow but good fallback)
        const session = await ChatSession.create({
            userId: user.id,
            courseId: courseId || "general",
            title: "General Chat",
        })
        sessionId = session._id.toString()
    }

    // 2. Save User Message
    await Message.create({
        userId: user.id,
        sessionId: sessionId,
        role: "user",
        content: message
    })

    // 3. Fetch History (Context Window)
    // Fetch last 10 messages for context, sorted by time
    const historyMessages = await Message.find({ sessionId }).sort({ createdAt: 1 }).limit(20) // Get last 20
    
    // Format history for Gemini
    // Gemini 1.5 Pro/Flash supports 'history' in chat sessions, but here we are doing single-turn generation with context.
    // We will append history to the prompt manually for simplicity and control.
    let conversationHistory = ""
    historyMessages.forEach(msg => {
        conversationHistory += `${msg.role === 'user' ? 'Student' : 'AI Tutor'}: ${msg.content}\n`
    })

    // Construct the system instruction and context
    let systemInstruction = `You are an AI Tutor for 9th/10th grade students following a specific syllabus.
    
    CORE INSTRUCTIONS:
    1. Explain topics in a simple, easy-to-understand way with real-life examples.
    2. STRICTLY answer based ONLY on the provided "COURSE SYLLABUS CONTEXT" and the specific "Topic Explanation" if provided.
    3. If the user asks for a summary, list of topics, or what is in the syllabus, USE the provided context to answer.
    4. If the user asks about a topic that is COMPLETELY UNRELATED to the "COURSE SYLLABUS CONTEXT" (e.g., asking about "Pakistan" when the syllabus is "Physics"), politey decline.
    5. Do not provide general knowledge answers if the topic is not in the syllabus.
    6. **ALWAYS prioritize the "Topic Explanation" provided in this prompt over general conversation history.**

    IMPORTANT FORMATTING RULES:
    - DO NOT use any Markdown formatting like bold (**), italics (*), or headings (#, ##, etc.).
    - Use plain text only.
    - Use simple dashes (-) for bullet points.
    - Keep the language simple and friendly.`

    if (courseContext) {
      systemInstruction += `\n\nCOURSE SYLLABUS CONTEXT:\n${courseContext}\n\nREMINDER: You must ONLY answer using the information above. If the question is outside this syllabus, apologize and stick to the course content.`
    }

    if (topicTitle && topicContent) {
      systemInstruction += `\n\nTopic to explain: ${topicTitle}\nTopic Explanation (Context): ${topicContent}`
    }

    const prompt = `${systemInstruction}\n\nCONVERSATION HISTORY:\n${conversationHistory}\n\nStudent Question: ${message}`

    // Construct URL using gemini-1.5-flash (standard for v1beta)
    const model = "gemini-2.5-flash"; 
    const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?key=${apiKey}`;

    const response = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Gemini API Error (${response.status} ${response.statusText}):`, errorText);
      
      let errorMessage = `Gemini API Error: ${response.status} ${response.statusText}`;
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.error?.message) {
          errorMessage = errorJson.error.message;
        }
      } catch (e) {
        // use raw text if json parse fails
        errorMessage += ` - ${errorText}`;
      }
      
      // Add helpful hint for 404s
      if (response.status === 404) {
        errorMessage += " (Hint: Check if 'Generative Language API' is enabled in your Google Cloud Console or if the model name is correct for your region.)";
      }
      
      throw new Error(errorMessage);
    }

    // 4. Stream Response & Save to DB
    // We need to accumulate the full text to save it to the DB after streaming is done.
    let fullAIResponse = "";

    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader();
        if (!reader) return;

        const decoder = new TextDecoder();
        const encoder = new TextEncoder();
        let buffer = "";

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            
            let startIdx;
            while ((startIdx = buffer.indexOf('"text": "')) !== -1) {
              const contentStart = startIdx + 9;
              const endIdx = buffer.indexOf('"', contentStart);
              if (endIdx === -1) break; // Wait for more data

              const text = buffer.substring(contentStart, endIdx);
              // Handle escaped characters (very basic)
              const cleanText = text.replace(/\\n/g, '\n').replace(/\\"/g, '"');
              
              fullAIResponse += cleanText; // Accumulate
              controller.enqueue(encoder.encode(cleanText));
              buffer = buffer.substring(endIdx + 1);
            }
          }
        } catch (err) {
          console.error("Streaming error:", err);
        } finally {
          // SAVE AI RESPONSE TO DB
          try {
              if (fullAIResponse.trim()) {
                  await Message.create({
                      userId: user.id,
                      sessionId: sessionId,
                      role: "assistant",
                      content: fullAIResponse
                  });
              }
          } catch (dbError) {
              console.error("Failed to save AI response to DB:", dbError)
          }
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "X-Session-Id": sessionId, // Return the session ID header
      },
    });
  } catch (error: any) {
    console.error("Chat API Error:", error)
    return new Response(JSON.stringify({ error: error.message || "Internal Server Error" }), { status: 500, headers: { 'Content-Type': 'application/json' } })
  }
}
