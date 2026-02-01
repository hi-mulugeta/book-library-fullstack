// server/models/Book.js
const mongoose = require("mongoose");

// Define what a book looks like in our catalog
const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true, // Every book must have a title
    },
    author: {
      type: String,
      required: true, // Every book must have an author
    },
    status: {
      type: String,
      enum: ["available", "borrowed", "reserved"], // Only these statuses allowed
      default: "available",
    },
    pages: {
      type: Number,
      min: 1, // Can't have a book with 0 pages!
    },
    addedDate: {
      type: Date,
      default: Date.now, // Auto-stamp when book arrives
    },
  },
  {
    timestamps: true,
  },
);

// Create the Book model based on our blueprint
module.exports = mongoose.model("Book", bookSchema);
