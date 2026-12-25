// Adds 10 sample contexts. Run it once with: npm run seed
//
// It never deletes anything, so running it twice gives you two copies of each.
// To start again, open mongosh and run:
//   use contextkit
//   db.contexts.deleteMany({})
// Then run the seed again.

import "dotenv/config";
import { MongoClient } from "mongodb";

const sampleContexts = [
  {
    name: "AART Cybersecurity Project",
    category: "Development",
    description: "Reusable context for my software security project",
    tags: ["cybersecurity", "python", "development"],
    sections: [
      { title: "Project Background", content: "A static application security testing platform that scans source code for vulnerabilities." },
      { title: "Technology Stack", content: "Python, FastAPI, React and PostgreSQL." },
      { title: "Coding Preferences", content: "Keep the architecture simple and modular. Explain any security trade-offs." },
    ],
    createdAt: new Date("2026-12-02T09:30:00Z"),
  },
  {
    name: "NoSQL University Assignment",
    category: "Education",
    description: "Context for my database course project and viva",
    tags: ["mongodb", "react", "university"],
    sections: [
      { title: "Project Background", content: "A university project that demonstrates a document database in a real application." },
      { title: "Technology Stack", content: "React, Node.js, Express and MongoDB." },
      { title: "Requirements", content: "Every database query must be simple enough to explain in a viva." },
      { title: "My Level", content: "I know basic SQL and I am new to MongoDB." },
    ],
    createdAt: new Date("2026-12-04T14:00:00Z"),
  },
  {
    name: "Campus Events Web App",
    category: "Development",
    description: "A web app where students find and join campus events",
    tags: ["web", "react", "node"],
    sections: [
      { title: "Project Background", content: "Students miss events because announcements are spread over many group chats." },
      { title: "Technology Stack", content: "React, Tailwind CSS, Node.js and MongoDB." },
      { title: "Requirements", content: "Event listing, category filter, and a mobile-friendly layout." },
    ],
    createdAt: new Date("2026-12-07T11:15:00Z"),
  },
  {
    name: "Meal Prep Startup Idea",
    category: "Business",
    description: "Early planning for an affordable student meal service",
    tags: ["startup", "food", "planning"],
    sections: [
      { title: "Problem", content: "Students living away from home spend too much on unhealthy takeaway food." },
      { title: "Target Audience", content: "University students living in hostels or shared flats." },
      { title: "Constraints", content: "Very small starting budget and a team of two people." },
    ],
    createdAt: new Date("2026-12-09T16:45:00Z"),
  },
  {
    name: "Sleep and Grades Research",
    category: "Research",
    description: "Survey study on sleep habits and academic performance",
    tags: ["survey", "statistics", "health"],
    sections: [
      { title: "Research Question", content: "Is there a relationship between average sleep duration and semester grades?" },
      { title: "Methodology", content: "Anonymous online survey of undergraduate students, analysed using correlation." },
      { title: "Writing Style", content: "Formal academic English with APA references." },
    ],
    createdAt: new Date("2026-12-11T10:00:00Z"),
  },
  {
    name: "Learn Machine Learning Plan",
    category: "Personal",
    description: "A twelve-week plan for learning the basics",
    tags: ["learning", "machine-learning", "python"],
    sections: [
      { title: "Goal", content: "Understand the fundamentals and finish two small projects." },
      { title: "My Level", content: "Comfortable with Python, but rusty on linear algebra." },
      { title: "Preferences", content: "Short explanations, then a practical exercise. One hour each day." },
    ],
    createdAt: new Date("2026-12-14T19:20:00Z"),
  },
  {
    name: "Freelance Portfolio Project",
    category: "Development",
    description: "Personal site for attracting web design clients",
    tags: ["portfolio", "freelance", "design"],
    sections: [
      { title: "Target Audience", content: "Small local businesses that need their first website." },
      { title: "Technology Stack", content: "React, Vite and Tailwind CSS." },
    ],
    createdAt: new Date("2026-12-16T13:10:00Z"),
  },
  {
    name: "Operating Systems Exam Prep",
    category: "Education",
    description: "Revision context for the final exam",
    tags: ["exam", "revision", "operating-systems"],
    sections: [
      { title: "Topics", content: "Process scheduling, deadlocks, memory management and file systems." },
      { title: "Preferences", content: "Quiz me one question at a time and explain my mistakes." },
      { title: "Constraints", content: "The exam is closed-book and lasts two hours." },
    ],
    createdAt: new Date("2026-12-18T08:40:00Z"),
  },
  {
    name: "Phishing Detection Literature Review",
    category: "Research",
    description: "Reviewing papers on detecting phishing emails",
    tags: ["cybersecurity", "literature-review"],
    sections: [
      { title: "Research Question", content: "Which machine learning methods detect phishing emails most reliably?" },
      { title: "Scope", content: "Peer-reviewed papers published since 2020." },
      { title: "Writing Style", content: "Compare papers by theme instead of summarising them one by one." },
    ],
    createdAt: new Date("2026-12-21T15:30:00Z"),
  },
  {
    name: "Half Marathon Training",
    category: "Personal",
    description: "Background for getting useful training advice",
    tags: ["fitness", "running"],
    sections: [
      { title: "Goal", content: "Finish a half marathon in under two hours next spring." },
      { title: "Constraints", content: "I can train four days a week and I recently recovered from a knee injury." },
    ],
    createdAt: new Date("2026-12-23T07:00:00Z"),
  },
];

const client = new MongoClient(process.env.MONGODB_URI);

try {
  await client.connect();

  // INSERT MANY: save all the sample documents with one command.
  const result = await client.db("contextkit").collection("contexts").insertMany(sampleContexts);

  console.log(`Added ${result.insertedCount} sample contexts`);
} catch (error) {
  console.error("Seeding failed:", error.message);
  process.exitCode = 1;
} finally {
  await client.close();
}
