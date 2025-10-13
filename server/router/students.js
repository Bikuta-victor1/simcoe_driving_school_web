/**
 * Student API Routes for North Simcoe Driving School
 *
 * This file handles all HTTP requests related to student management:
 * - GET /api/students - Get all students (with search/filter/pagination)
 * - GET /api/students/:id - Get single student by ID
 * - POST /api/students - Create new student
 * - PUT /api/students/:id - Update existing student
 * - DELETE /api/students/:id - Delete student (soft delete)
 * - GET /api/students/stats - Get student statistics
 * - POST /api/students/import - Import students from Excel
 * - GET /api/students/export - Export students to Excel
 *
 * All routes require authentication (JWT token)
 */

import express from "express";
import { z } from "zod";
import Student from "../models/Student.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// ========================================
// VALIDATION SCHEMAS
// ========================================

/**
 * Zod schemas for request validation
 * These ensure incoming data matches expected format before processing
 */

// Schema for creating a new student
const createStudentSchema = z.object({
  fullName: z
    .string()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name cannot exceed 100 characters"),
  email: z.string().email("Invalid email format"),
  phoneNo: z.string().min(10, "Phone number must be at least 10 characters"),
  courseId: z
    .string()
    .min(1, "Course ID is required")
    .max(20, "Course ID cannot exceed 20 characters"),
  package: z
    .string()
    .min(1, "Package is required")
    .max(50, "Package name cannot exceed 50 characters"),
  location: z
    .string()
    .min(1, "Location is required")
    .max(50, "Location cannot exceed 50 characters"),
  amountPaid: z.number().min(0, "Amount paid cannot be negative").default(0),
  remainingBalance: z
    .number()
    .min(0, "Remaining balance cannot be negative")
    .default(0),
  licenseNo: z
    .string()
    .max(20, "License number cannot exceed 20 characters")
    .optional(),
  certification: z
    .enum(["In Progress", "Completed", "On Hold", "Cancelled"])
    .default("In Progress"),
  cabinetFileNo: z
    .string()
    .max(20, "Cabinet file number cannot exceed 20 characters")
    .optional(),
  additionalNotes: z
    .string()
    .max(1000, "Additional notes cannot exceed 1000 characters")
    .optional(),
});

// Schema for updating a student (all fields optional)
const updateStudentSchema = createStudentSchema.partial();

// Schema for query parameters
const querySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val) : 1)),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val) : 10)),
  search: z.string().optional(),
  certification: z
    .enum(["In Progress", "Completed", "On Hold", "Cancelled"])
    .optional(),
  location: z.string().optional(),
  sortBy: z
    .enum(["fullName", "email", "createdAt", "amountPaid"])
    .default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

// ========================================
// HELPER FUNCTIONS
// ========================================

// Authentication middleware is now imported from ../middleware/auth.js

/**
 * Error handling helper
 * Formats MongoDB and validation errors for consistent API responses
 */
const handleError = (error, res) => {
  console.error("Student API Error:", error);

  if (error.name === "ValidationError") {
    const errors = Object.values(error.errors).map((err) => err.message);
    return res.status(400).json({
      error: "Validation failed",
      details: errors,
    });
  }

  if (error.code === 11000) {
    // Duplicate key error (e.g., duplicate email)
    const field = Object.keys(error.keyPattern)[0];
    return res.status(409).json({
      error: `${field} already exists`,
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      error: "Invalid ID format",
    });
  }

  res.status(500).json({
    error: "Internal server error",
  });
};

/**
 * Build query object for filtering students
 */
const buildQuery = (validatedQuery) => {
  const query = { status: "Active" }; // Only show active students by default

  // Text search across multiple fields
  if (validatedQuery.search) {
    query.$text = { $search: validatedQuery.search };
  }

  // Filter by certification status
  if (validatedQuery.certification) {
    query.certification = validatedQuery.certification;
  }

  // Filter by location
  if (validatedQuery.location) {
    query.location = { $regex: validatedQuery.location, $options: "i" };
  }

  return query;
};

/**
 * Build sort object for ordering results
 */
const buildSort = (sortBy, sortOrder) => {
  const sort = {};
  sort[sortBy] = sortOrder === "asc" ? 1 : -1;
  return sort;
};

// ========================================
// API ROUTES
// ========================================

/**
 * GET /api/students
 * Get all students with optional filtering, searching, and pagination
 *
 * Query Parameters:
 * - page: Page number (default: 1)
 * - limit: Results per page (default: 10)
 * - search: Text search across name, email, phone, course, location
 * - certification: Filter by certification status
 * - location: Filter by location
 * - sortBy: Sort field (fullName, email, createdAt, amountPaid)
 * - sortOrder: Sort direction (asc, desc)
 */
router.get("/", requireAuth, async (req, res) => {
  try {
    // Validate query parameters
    const validatedQuery = querySchema.parse(req.query);

    // Build MongoDB query
    const query = buildQuery(validatedQuery);
    const sort = buildSort(validatedQuery.sortBy, validatedQuery.sortOrder);

    // Calculate pagination
    const skip = (validatedQuery.page - 1) * validatedQuery.limit;

    // Execute queries in parallel
    const [students, totalCount] = await Promise.all([
      Student.find(query)
        .populate("createdBy", "name email")
        .populate("lastModifiedBy", "name email")
        .sort(sort)
        .skip(skip)
        .limit(validatedQuery.limit)
        .lean(), // Use lean() for better performance when not modifying
      Student.countDocuments(query),
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / validatedQuery.limit);
    const hasNextPage = validatedQuery.page < totalPages;
    const hasPrevPage = validatedQuery.page > 1;

    res.json({
      success: true,
      data: students,
      pagination: {
        currentPage: validatedQuery.page,
        totalPages,
        totalCount,
        limit: validatedQuery.limit,
        hasNextPage,
        hasPrevPage,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Invalid query parameters",
        details: error.errors.map((err) => err.message),
      });
    }
    handleError(error, res);
  }
});

/**
 * GET /api/students/stats
 * Get student statistics for dashboard
 */
router.get("/stats", requireAuth, async (req, res) => {
  try {
    const stats = await Student.getStats();

    // If no students exist, return default stats
    const defaultStats = {
      totalStudents: 0,
      totalAmountReceived: 0,
      totalRemainingBalance: 0,
      totalCost: 0,
      completedStudents: 0,
      inProgressStudents: 0,
    };

    res.json({
      success: true,
      data: stats[0] || defaultStats,
    });
  } catch (error) {
    handleError(error, res);
  }
});

/**
 * GET /api/students/search/:query
 * Search students by text query
 * Uses MongoDB text search across indexed fields
 */
router.get("/search/:query", requireAuth, async (req, res) => {
  try {
    const searchQuery = req.params.query;

    if (!searchQuery || searchQuery.length < 2) {
      return res.status(400).json({
        error: "Search query must be at least 2 characters",
      });
    }

    const students = await Student.find({
      $text: { $search: searchQuery },
      status: "Active",
    })
      .populate("createdBy", "name email")
      .sort({ score: { $meta: "textScore" } }) // Sort by relevance
      .limit(20) // Limit results
      .lean();

    res.json({
      success: true,
      data: students,
      query: searchQuery,
    });
  } catch (error) {
    handleError(error, res);
  }
});

/**
 * GET /api/students/:id
 * Get a single student by ID
 */
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("lastModifiedBy", "name email");

    if (!student) {
      return res.status(404).json({
        error: "Student not found",
      });
    }

    res.json({
      success: true,
      data: student,
    });
  } catch (error) {
    handleError(error, res);
  }
});

/**
 * POST /api/students
 * Create a new student
 *
 * Body should contain student data matching createStudentSchema
 * The createdBy field will be automatically set from the authenticated user
 */
router.post("/", requireAuth, async (req, res) => {
  try {
    // Validate request body
    const validatedData = createStudentSchema.parse(req.body);

    // Add system fields
    const studentData = {
      ...validatedData,
      createdBy: req.user.id, // From authenticated user
      lastModifiedBy: req.user.id,
    };

    // Create new student
    const student = new Student(studentData);
    await student.save();

    // Populate user references for response
    await student.populate([
      { path: "createdBy", select: "name email" },
      { path: "lastModifiedBy", select: "name email" },
    ]);

    res.status(201).json({
      success: true,
      message: "Student created successfully",
      data: student,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Invalid student data",
        details: error.errors.map((err) => err.message),
      });
    }
    handleError(error, res);
  }
});

/**
 * PUT /api/students/:id
 * Update an existing student
 *
 * Body should contain fields to update (all optional)
 * The lastModifiedBy field will be automatically set
 */
router.put("/:id", requireAuth, async (req, res) => {
  try {
    // Validate request body
    const validatedData = updateStudentSchema.parse(req.body);

    // Add system fields
    const updateData = {
      ...validatedData,
      lastModifiedBy: req.user.id,
    };

    // Find and update student
    const student = await Student.findByIdAndUpdate(req.params.id, updateData, {
      new: true, // Return updated document
      runValidators: true, // Run schema validation
    }).populate([
      { path: "createdBy", select: "name email" },
      { path: "lastModifiedBy", select: "name email" },
    ]);

    if (!student) {
      return res.status(404).json({
        error: "Student not found",
      });
    }

    res.json({
      success: true,
      message: "Student updated successfully",
      data: student,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Invalid student data",
        details: error.errors.map((err) => err.message),
      });
    }
    handleError(error, res);
  }
});

/**
 * DELETE /api/students/:id
 * Soft delete a student (set status to 'Archived')
 * This preserves the record for audit purposes
 */
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      {
        status: "Archived",
        lastModifiedBy: req.user.id,
      },
      { new: true }
    );

    if (!student) {
      return res.status(404).json({
        error: "Student not found",
      });
    }

    res.json({
      success: true,
      message: "Student archived successfully",
    });
  } catch (error) {
    handleError(error, res);
  }
});

export default router;
