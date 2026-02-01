require("dotenv").config();

// server/server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
// Import routes
const bookRoutes = require("./routes/bookRoutes");

const app = express();

// Middleware - like library entry gates checking incoming visitors
app.use(cors()); // Allow frontend to communicate
app.use(express.json()); // Parse JSON requests

// Database connection - connecting to the library's storage warehouse
// Database connection
const connectDB = async () => {
  try {
    await mongoose.connect(`${process.env.MONGO_URI}`);

    // Only start server after DB connection is established
    app.listen(process.env.PORT, () => {
      console.log(
        `✅ MongoDB connected successfully and Library server open on shelf ${process.env.PORT}`,
      );
    });
  } catch (error) {
    console.error("❌ Database connection failed:", error);
    process.exit(1); // Exit process with failure
  }
};
connectDB();

app.use("/api/books", bookRoutes); // Mount book routes
