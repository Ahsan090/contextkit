import "dotenv/config";
import express from "express";
import cors from "cors";
import { MongoClient, ObjectId } from "mongodb";

const app = express();
app.use(cors()); // lets the React app (another port) call this server
app.use(express.json()); // turns JSON request bodies into req.body

// Connect to MongoDB, then choose the database and the collection.
// MongoDB creates both automatically when the first document is saved.
const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db("contextkit");
const collection = db.collection("contexts");

// INDEX: keep a sorted list of categories so filtering by category is faster.
// 1 means ascending order. If the index already exists, nothing happens.
await collection.createIndex({ category: 1 });

// ---------- READ: all contexts, with optional filters ----------
app.get("/api/contexts", async (req, res) => {
  try {
    // An empty query {} matches every document.
    const query = {};

    if (req.query.category) {
      query.category = req.query.category;
    }

    if (req.query.search) {
      // Plain JavaScript, not MongoDB: treat symbols such as + or ( as normal text.
      const searchText = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      // $regex finds names containing the text. "i" ignores upper/lower case.
      query.name = { $regex: searchText, $options: "i" };
    }

    if (req.query.sectionTitle) {
      // Dot notation looks inside the embedded documents in the sections array.
      query["sections.title"] = req.query.sectionTitle;
    }

    // FIND: get every document that matches the query, as a JavaScript array.
    const contexts = await collection.find(query).toArray();
    res.json(contexts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load contexts" });
  }
});

// ---------- STATISTICS ----------
app.get("/api/stats/summary", async (req, res) => {
  try {
    // COUNT: how many documents are in the collection.
    const totalContexts = await collection.countDocuments();

    // AGGREGATE: group documents by category and add 1 for each document.
    const categories = await collection
      .aggregate([{ $group: { _id: "$category", total: { $sum: 1 } } }])
      .toArray();

    res.json({ totalContexts, categories });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load statistics" });
  }
});

// ---------- READ: one context ----------
app.get("/api/contexts/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid context ID" });
    }

    // FIND ONE: get the single document with this _id (null if there is none).
    const context = await collection.findOne({ _id: new ObjectId(id) });

    if (!context) {
      return res.status(404).json({ error: "Context not found" });
    }
    res.json(context);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load the context" });
  }
});

// ---------- CREATE ----------
app.post("/api/contexts", async (req, res) => {
  try {
    const { name, category, description = "", tags = [], sections = [] } = req.body;
    if (!name || !category) {
      return res.status(400).json({ error: "Name and category are required" });
    }

    const context = { name, category, description, tags, sections, createdAt: new Date() };

    // INSERT ONE: save one new document, with its sections embedded inside it.
    // MongoDB adds the _id for us.
    const result = await collection.insertOne(context);

    res.status(201).json({ id: result.insertedId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not create the context" });
  }
});

// ---------- UPDATE ----------
app.put("/api/contexts/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid context ID" });
    }

    const { name, category, description = "", tags = [], sections = [] } = req.body;
    if (!name || !category) {
      return res.status(400).json({ error: "Name and category are required" });
    }

    // UPDATE ONE: find the document by _id, then change only the fields in $set.
    // The whole sections array is replaced. createdAt is not listed, so it stays.
    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { name, category, description, tags, sections } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: "Context not found" });
    }
    res.json({ message: "Context updated" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not update the context" });
  }
});

// ---------- DELETE ----------
app.delete("/api/contexts/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid context ID" });
    }

    // DELETE ONE: remove the document with this _id, including its sections.
    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Context not found" });
    }
    res.json({ message: "Context deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not delete the context" });
  }
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`ContextKit server: http://localhost:${port}`));
