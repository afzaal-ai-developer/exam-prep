import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Test from "@/models/Test";
import Chapter from "@/models/Chapter";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get("courseId");
  const topicId = searchParams.get("topicId");
  const topicTitle = searchParams.get("topicTitle");

  if (!courseId || (!topicId && !topicTitle)) {
    return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
  }

  await connectDB();

  try {
    let test;

    // 1. Try finding by topicId directly
    if (topicId) {
      test = await Test.findOne({ courseId, topicId }).lean();
    }

    // 2. Fallback: Search by matching topic title
    if (!test && topicTitle) {
      // Try finding a test that has the same title as the topic
      test = await Test.findOne({ 
        courseId, 
        $or: [
          { title: topicTitle },
          { title: new RegExp(`^${topicTitle}$`, 'i') } // Case-insensitive match
        ]
      }).lean();

      // 3. Fallback: Find the chapter/topic and search by its ID (if test was created recently)
      if (!test) {
        const chapter = await Chapter.findOne({
          courseId,
          "topics.title": topicTitle
        }).lean();

        if (chapter) {
          const topic = chapter.topics.find((t: any) => t.title === topicTitle);
          if (topic) {
              test = await Test.findOne({ courseId, topicId: topic._id }).lean();
          }
        }
      }
    }

    if (!test) {
      return NextResponse.json({ found: false });
    }

    return NextResponse.json({ found: true, test });

  } catch (error) {
    console.error("Error fetching topic test:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
