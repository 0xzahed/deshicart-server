const express = require("express");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

let db;
let productsCollection;

async function connectDB() {
  try {
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );

    db = client.db("DeshiCart");
    productsCollection = db.collection("products");
  } catch (error) {
    console.error("MongoDB connection error:", error);
  }
}

connectDB();

// Root route
app.get("/", (req, res) => {
  res.send("DeshiCart Server is Running");
});

// Get all products
app.get("/api/products", async (req, res) => {
  try {
    const products = await productsCollection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    res.json(products);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching products", error: error.message });
  }
});

// Get single product
app.get("/api/products/:id", async (req, res) => {
  try {
    const product = await productsCollection.findOne({
      _id: new ObjectId(req.params.id),
    });
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching product", error: error.message });
  }
});

// Create product
app.post("/api/products", async (req, res) => {
  try {
    const {
      title,
      shortDescription,
      fullDescription,
      price,
      imageUrl,
      category,
      createdBy,
    } = req.body;

    const newProduct = {
      title,
      shortDescription,
      fullDescription,
      price: parseFloat(price),
      imageUrl:
        imageUrl ||
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
      category: category || "Electronics",
      createdBy: createdBy || "admin",
      createdAt: new Date(),
    };

    const result = await productsCollection.insertOne(newProduct);
    const savedProduct = await productsCollection.findOne({
      _id: result.insertedId,
    });
    res.status(201).json(savedProduct);
  } catch (error) {
    res
      .status(400)
      .json({ message: "Error creating product", error: error.message });
  }
});

// Update product
app.put("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      shortDescription,
      fullDescription,
      price,
      imageUrl,
      category,
    } = req.body;

    const updateData = {
      title,
      shortDescription,
      fullDescription,
      price: parseFloat(price),
      imageUrl,
      category,
      updatedAt: new Date(),
    };

    const result = await productsCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: "after" }
    );

    if (!result) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(result);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating product", error: error.message });
  }
});

// Delete product
app.delete("/api/products/:id", async (req, res) => {
  try {
    const result = await productsCollection.findOneAndDelete({
      _id: new ObjectId(req.params.id),
    });
    if (!result) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "Product deleted successfully", product: result });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting product", error: error.message });
  }
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Server is running" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("\n" + "=".repeat(50));
  console.log("🚀 DeshiCart Server Started Successfully!");
  console.log("=".repeat(50));
  console.log(`📍 Server URL: http://localhost:${PORT}`);
  console.log(`🌐 API Base: http://localhost:${PORT}/api`);
  console.log(`💚 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`📦 Products: http://localhost:${PORT}/api/products`);
  console.log("=".repeat(50) + "\n");
});
