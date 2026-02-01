// server/routes/bookRoutes.js
const express = require("express");
const router = express.Router();
const Book = require("../models/Book");
const mongoose = require("mongoose");

// Helper function to validate ObjectId
const validateObjectId = (id, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      error: "Invalid ID format",
      message: "The provided ID is not a valid MongoDB ObjectId",
      receivedId: id,
    });
  }
  return true;
};

// GET all books - like browsing the entire catalog
router.get("/", async (req, res) => {
  try {
    console.log("📚 Fetching all books...");
    const books = await Book.find().sort({ createdAt: -1 }); // Fetch all books sorted by newest first

    res.json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (error) {
    console.error("❌ Error fetching books:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch books from database",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// GET a single book by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId format
    const isValidId = validateObjectId(id, res);
    if (isValidId !== true) return;

    console.log(`🔍 Fetching book with ID: ${id}`);
    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
        bookId: id,
        suggestion:
          "Check if the book ID is correct or if the book has been removed",
      });
    }

    res.json({
      success: true,
      data: book,
    });
  } catch (error) {
    console.error("❌ Error fetching book by ID:", error);
    res.status(500).json({
      success: false,
      message: "Server error while retrieving book",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// POST a new book - like adding a new book to the catalog
router.post("/", async (req, res) => {
  try {
    console.log("📝 Creating new book...");

    // Validate required fields
    const { title, author } = req.body;
    if (!title || !author) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
        required: ["title", "author"],
        received: Object.keys(req.body),
      });
    }

    const newBook = new Book(req.body);
    const savedBook = await newBook.save();

    console.log(`✅ Book created successfully: ${savedBook._id}`);
    res.status(201).json({
      success: true,
      message: "Book added successfully",
      data: savedBook,
    });
  } catch (error) {
    console.error("❌ Error adding book:", error);

    // Handle different types of errors
    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors).map((err) => ({
        field: err.path,
        message: err.message,
      }));

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validationErrors,
      });
    }

    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Duplicate entry",
        error: "A book with similar details already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create book",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// PUT update a book - like updating a book's status
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId format
    const isValidId = validateObjectId(id, res);
    if (isValidId !== true) return;

    // Check if request body is empty
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No update data provided",
        suggestion:
          "Provide at least one field to update (title, author, genre, etc.)",
      });
    }

    console.log(`✏️ Updating book with ID: ${id}`);
    const updatedBook = await Book.findByIdAndUpdate(id, req.body, {
      new: true, // Return the updated document
      runValidators: true, // Run schema validators on update
      context: "query", // Needed for some validators
    });

    if (!updatedBook) {
      return res.status(404).json({
        success: false,
        message: "Book not found for update",
        bookId: id,
      });
    }

    res.json({
      success: true,
      message: "Book updated successfully",
      data: updatedBook,
    });
  } catch (error) {
    console.error("❌ Error updating book:", error);

    // Handle validation errors
    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors).map((err) => ({
        field: err.path,
        message: err.message,
      }));

      return res.status(400).json({
        success: false,
        message: "Update validation failed",
        errors: validationErrors,
      });
    }

    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Duplicate entry",
        error: "A book with similar details already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update book",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// DELETE a book - like removing a damaged book
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId format
    const isValidId = validateObjectId(id, res);
    if (isValidId !== true) return;

    console.log(`🗑️ Deleting book with ID: ${id}`);
    const deletedBook = await Book.findByIdAndDelete(id);

    if (!deletedBook) {
      return res.status(404).json({
        success: false,
        message: "Book not found for deletion",
        bookId: id,
        suggestion: "The book may have already been deleted",
      });
    }

    res.json({
      success: true,
      message: "Book removed from library",
      data: {
        id: deletedBook._id,
        title: deletedBook.title,
        author: deletedBook.author,
        deletedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("❌ Error deleting book:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete book",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// PATCH endpoint for partial updates (optional bonus endpoint)
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId format
    const isValidId = validateObjectId(id, res);
    if (isValidId !== true) return;

    // Check if request body is empty
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No update data provided",
      });
    }

    console.log(`🔧 Partially updating book with ID: ${id}`);

    // Use findByIdAndUpdate with $set for partial updates
    const updatedBook = await Book.findByIdAndUpdate(
      id,
      { $set: req.body }, // Only update provided fields
      {
        new: true,
        runValidators: true,
        context: "query",
      },
    );

    if (!updatedBook) {
      return res.status(404).json({
        success: false,
        message: "Book not found for update",
        bookId: id,
      });
    }

    res.json({
      success: true,
      message: "Book partially updated successfully",
      data: updatedBook,
    });
  } catch (error) {
    console.error("❌ Error in PATCH update:", error);

    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors).map((err) => ({
        field: err.path,
        message: err.message,
      }));

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validationErrors,
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update book",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

module.exports = router;
