// Test script to diagnose backend issues
const { MongoClient } = require("mongodb");

const uri = process.env.DATABASE_URI || "mongodb://localhost:27017/dev";

async function testMongo() {
  console.log("Testing MongoDB connection...");
  console.log("URI:", uri);
  
  try {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    await client.connect();
    console.log("✓ MongoDB connection successful!");
    await client.close();
  } catch (e) {
    console.error("✗ MongoDB connection failed:", e.message);
    console.log("\nPossible solutions:");
    console.log("1. MongoDB service is not running - run: net start MongoDB");
    console.log("2. MongoDB URI is incorrect - check .env file");
    console.log("3. MongoDB is not installed");
  }
}

testMongo();
