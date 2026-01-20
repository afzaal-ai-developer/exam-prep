const mongoose = require('mongoose');

// Hardcoded for debugging script purposes
const MONGODB_URI = "mongodb+srv://admin:admin%4012345*admin@cluster1.cyeijrt.mongodb.net/?appName=Cluster1";

// Define Schemas (simplified for inspection)
const SubjectSchema = new mongoose.Schema({
    userId: String,
    name: String,
});
const Subject = mongoose.models.Subject || mongoose.model('Subject', SubjectSchema);

const CourseSchema = new mongoose.Schema({
    title: String,
    aiVoiceAgentConfig: String,
});
const Course = mongoose.models.Course || mongoose.model('Course', CourseSchema);

async function inspectData() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log("Connected to MongoDB");

        console.log("\n--- Checking Courses ---");
        const courses = await Course.find({});
        console.log(`Found ${courses.length} courses.`);
        courses.forEach(c => {
            console.log(`Course: "${c.title}"`);
            console.log(`  - Config Present: ${c.aiVoiceAgentConfig ? 'YES' : 'NO'}`);
            if (c.aiVoiceAgentConfig) {
                console.log(`  - Config Value (first 50 chars): ${c.aiVoiceAgentConfig.substring(0, 50)}...`);
            }
        });

        console.log("\n--- Checking Subjects (Enrollments) ---");
        const subjects = await Subject.find({});
        console.log(`Found ${subjects.length} enrolled subjects.`);
        subjects.forEach(s => {
            console.log(`User: ${s.userId} -> Subject: "${s.name}"`);
        });

        // Cross-reference
        console.log("\n--- Cross-Reference Analysis ---");
        const courseTitlesWithAgent = courses
            .filter(c => c.aiVoiceAgentConfig && c.aiVoiceAgentConfig.trim() !== "")
            .map(c => c.title);
        
        console.log("Courses with valid Agent Config:", courseTitlesWithAgent);

        const enrolledSubjectsWithAgents = subjects.filter(s => courseTitlesWithAgent.includes(s.name));
        console.log(`Total enrollments that SHOULD see an agent: ${enrolledSubjectsWithAgents.length}`);

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.disconnect();
    }
}

inspectData();