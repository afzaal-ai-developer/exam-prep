
const mongoose = require('mongoose');

// Hardcoded for debugging script purposes
const MONGODB_URI = "mongodb+srv://admin:admin%4012345*admin@cluster1.cyeijrt.mongodb.net/?appName=Cluster1";

const CourseSchema = new mongoose.Schema({
    title: String,
    aiVoiceAgentConfig: String,
});
const Course = mongoose.models.Course || mongoose.model('Course', CourseSchema);

const TARGET_COURSE = "Computer"; // We'll update this one
const IFRAME_CODE = '<iframe src="https://bey.chat/8a4d9ab9-2f97-4f25-9328-7ca542269fec" width="100%" height="600px" frameborder="0" allowfullscreen allow="camera; microphone; fullscreen" style="border: none; max-width: 100%;"></iframe>';

async function fixData() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log("Connected to MongoDB");

        console.log(`Updating course: "${TARGET_COURSE}"...`);
        
        const result = await Course.updateOne(
            { title: TARGET_COURSE },
            { $set: { aiVoiceAgentConfig: IFRAME_CODE } }
        );

        if (result.modifiedCount > 0) {
            console.log("SUCCESS: Course updated with AI Voice Agent config.");
        } else {
            console.log("WARNING: No course was updated. Check if the course title matches exactly.");
        }

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.disconnect();
    }
}

fixData();
