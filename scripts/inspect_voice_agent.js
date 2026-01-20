
const mongoose = require('mongoose');

// Hardcoded for debugging script purposes
const MONGODB_URI = "mongodb+srv://admin:admin%4012345*admin@cluster1.cyeijrt.mongodb.net/?appName=Cluster1";

const CourseSchema = new mongoose.Schema({
    title: String,
    aiVoiceAgentConfig: String,
});
const Course = mongoose.models.Course || mongoose.model('Course', CourseSchema);

const TARGET_COURSE = "Computer";

async function inspectCourse() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log("Connected to MongoDB");

        const course = await Course.findOne({ title: TARGET_COURSE });
        if (course) {
            console.log(`Course Found: ${course.title}`);
            console.log("--- START CONFIG ---");
            console.log(course.aiVoiceAgentConfig);
            console.log("--- END CONFIG ---");
        } else {
            console.log("Course not found");
        }

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.disconnect();
    }
}

inspectCourse();
