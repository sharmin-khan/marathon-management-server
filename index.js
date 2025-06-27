const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 5000;
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.0eyhim6.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();

    const db = client.db("marathonManagement");
    const marathonCollection = db.collection("marathon");
    const registrationCollection = db.collection("registrations");

    //  All Marathon Cards (for Nav page)
    app.get("/marathonCard", async (req, res) => {
      const result = await marathonCollection.find().toArray();
      res.send(result);
    });

    //  6 Marathon Cards (for Home page)
    app.get("/marathon", async (req, res) => {
      const result = await marathonCollection.find().limit(6).toArray();
      res.send(result);
    });

    // Single Marathon
    app.get("/marathon/:id", async (req, res) => {
      const id = req.params.id;
      const result = await marathonCollection.findOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    // Registration POST
    app.post("/register-marathon", async (req, res) => {
      try {
        const registrationData = req.body;
        const result = await registrationCollection.insertOne(registrationData);
        res.send({ success: true, insertedId: result.insertedId });
      } catch (error) {
        res.status(500).send({ success: false, error: error.message });
      }
    });

    // Increment Registration Count
    app.patch("/update-count/:id", async (req, res) => {
      const id = req.params.id;
      try {
        const result = await marathonCollection.updateOne(
          { _id: new ObjectId(id) },
          { $inc: { registrationCount: 1 } }
        );
        res.send({ success: true, modifiedCount: result.modifiedCount });
      } catch (error) {
        res.status(500).send({ success: false, error: error.message });
      }
    });

    await client.db("admin").command({ ping: 1 });
    console.log(" Connected to MongoDB!");
  } finally {
    // await client.close(); // Keep server running
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Marathon server running");
});
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
