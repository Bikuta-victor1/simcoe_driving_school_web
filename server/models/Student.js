/**
 * Student Model for North Simcoe Driving School
 *
 * This file defines the Student schema using Mongoose ODM (Object Document Mapper).
 * Mongoose is a library that makes MongoDB easier to work with in Node.js by providing:
 * - Schema validation
 * - Type casting
 * - Middleware (pre/post hooks)
 * - Instance and static methods
 * - Indexes
 *
 * Key Concepts:
 * - Schema: Defines the structure and validation rules for documents
 * - Model: A class that creates and reads documents from MongoDB
 * - Document: A single record in the database (like a row in SQL)
 * - Collection: A group of documents (like a table in SQL)
 */

import mongoose from "mongoose";

/**
 * Creating the Student Schema
 *
 * mongoose.Schema() defines the structure of documents in the 'students' collection.
 * The first parameter is the schema definition object.
 * The second parameter is options (timestamps, virtuals, etc.)
 */
const studentSchema = new mongoose.Schema(
  {
    // ========================================
    // PERSONAL INFORMATION FIELDS
    // ========================================

    /**
     * Student's Full Name
     * - type: String - MongoDB will store this as a string
     * - required: [true, "message"] - Field is mandatory, custom error message
     * - trim: true - Automatically removes whitespace from beginning/end
     * - maxlength: [100, "message"] - Maximum 100 characters, custom error message
     */
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      maxlength: [100, "Full name cannot exceed 100 characters"],
    },

    /**
     * Student's Email Address
     * - unique: true - No two students can have the same email (creates unique index)
     * - lowercase: true - Automatically converts to lowercase before saving
     * - match: [regex, message] - Validates email format using regular expression
     *
     * Email regex breakdown:
     * ^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$
     * ^ - Start of string
     * \w+ - One or more word characters
     * ([.-]?\w+)* - Optional dot or dash followed by word characters, repeatable
     * @ - Literal @ symbol
     * \w+ - One or more word characters (domain name)
     * ([.-]?\w+)* - Optional dot or dash followed by word characters
     * (\.\w{2,3})+$ - Dot followed by 2-3 word characters, repeatable, end of string
     */
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email address",
      ],
    },

    /**
     * Student's Phone Number
     * - match: [regex, message] - Validates phone number format
     *
     * Phone regex breakdown:
     * ^[\+]?[1-9][\d]{0,15}$
     * ^ - Start of string
     * [\+]? - Optional + symbol
     * [1-9] - First digit must be 1-9 (not 0)
     * [\d]{0,15} - Followed by 0-15 digits
     * $ - End of string
     */
    phoneNo: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      match: [/^[\+]?[1-9][\d]{0,15}$/, "Please enter a valid phone number"],
    },

    // ========================================
    // COURSE INFORMATION FIELDS
    // ========================================

    /**
     * Course ID (e.g., "BDE-001")
     * - uppercase: true - Automatically converts to uppercase before saving
     * - This ensures consistency in how course IDs are stored
     */
    courseId: {
      type: String,
      required: [true, "Course ID is required"],
      trim: true,
      uppercase: true,
      maxlength: [20, "Course ID cannot exceed 20 characters"],
    },

    /**
     * Package Type (e.g., "Standard Package", "Premium Package")
     * - Describes the driving course package the student purchased
     */
    package: {
      type: String,
      required: [true, "Package is required"],
      trim: true,
      maxlength: [50, "Package name cannot exceed 50 characters"],
    },

    /**
     * Location where the course is being conducted
     * - Could be city names like "Barrie", "Orillia", etc.
     */
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
      maxlength: [50, "Location cannot exceed 50 characters"],
    },

    // ========================================
    // FINANCIAL INFORMATION FIELDS
    // ========================================

    /**
     * Amount Already Paid by Student
     * - type: Number - MongoDB stores this as a number (not string)
     * - min: [0, "message"] - Ensures the value is not negative
     * - default: 0 - If no value provided, defaults to 0
     */
    amountPaid: {
      type: Number,
      required: [true, "Amount paid is required"],
      min: [0, "Amount paid cannot be negative"],
      default: 0,
    },

    /**
     * Remaining Balance Owed by Student
     * - Similar validation to amountPaid
     * - Used to track outstanding payments
     */
    remainingBalance: {
      type: Number,
      required: [true, "Remaining balance is required"],
      min: [0, "Remaining balance cannot be negative"],
      default: 0,
    },

    /**
     * Total Cost of the Course Package
     * - default: function() - This is a computed default value
     * - Uses 'this' to access other fields in the same document
     * - Automatically calculated as: amountPaid + remainingBalance
     * - This ensures totalCost is always accurate
     */
    totalCost: {
      type: Number,
      min: [0, "Total cost cannot be negative"],
      default: function () {
        return this.amountPaid + this.remainingBalance;
      },
    },

    // ========================================
    // LICENSE AND CERTIFICATION FIELDS
    // ========================================

    /**
     * Driver's License Number
     * - sparse: true - This is a special index option
     * - Allows multiple documents to have null/undefined values
     * - But enforces uniqueness for non-null values
     * - Useful when field is optional but should be unique when provided
     */
    licenseNo: {
      type: String,
      trim: true,
      maxlength: [20, "License number cannot exceed 20 characters"],
      sparse: true, // Allows multiple null values but enforces uniqueness for non-null values
    },

    /**
     * Certification Status
     * - enum: {values: [...], message: "..."} - Restricts values to specific options
     * - This is like a dropdown in a form - only these values are allowed
     * - Custom error message if invalid value is provided
     * - default: "In Progress" - New students start with this status
     */
    certification: {
      type: String,
      required: [true, "Certification status is required"],
      enum: {
        values: ["In Progress", "Completed", "On Hold", "Cancelled"],
        message:
          "Certification status must be one of: In Progress, Completed, On Hold, Cancelled",
      },
      default: "In Progress",
    },

    // ========================================
    // ADMINISTRATIVE INFORMATION FIELDS
    // ========================================

    /**
     * Physical File Number in Filing Cabinet
     * - Optional field for physical record keeping
     * - sparse: true - Optional but unique when provided
     */
    cabinetFileNo: {
      type: String,
      trim: true,
      maxlength: [20, "Cabinet file number cannot exceed 20 characters"],
      sparse: true,
    },

    /**
     * Additional Notes/Comments
     * - Large text field for any extra information
     * - Useful for instructor notes, special requirements, etc.
     */
    additionalNotes: {
      type: String,
      trim: true,
      maxlength: [1000, "Additional notes cannot exceed 1000 characters"],
    },

    // ========================================
    // SYSTEM INFORMATION FIELDS
    // ========================================

    /**
     * User Who Created This Student Record
     * - type: mongoose.Schema.Types.ObjectId - References another document
     * - ref: "User" - Points to the User model/collection
     * - This creates a relationship between Student and User documents
     * - Required to track who added each student
     */
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Created by user is required"],
    },

    /**
     * User Who Last Modified This Record
     * - Similar to createdBy but tracks the last editor
     * - Optional field (not required)
     */
    lastModifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // ========================================
    // STATUS AND METADATA FIELDS
    // ========================================

    /**
     * Record Status
     * - Used for soft deletes and record management
     * - "Active" - Normal working record
     * - "Inactive" - Temporarily disabled
     * - "Archived" - Moved to archive (soft delete)
     */
    status: {
      type: String,
      enum: {
        values: ["Active", "Inactive", "Archived"],
        message: "Status must be one of: Active, Inactive, Archived",
      },
      default: "Active",
    },

    /**
     * Record Creation Timestamp
     * - type: Date - MongoDB stores as Date object
     * - default: Date.now - Automatically set when document is created
     * - Note: We also have timestamps: true in schema options
     */
    createdAt: {
      type: Date,
      default: Date.now,
    },

    /**
     * Record Last Update Timestamp
     * - Similar to createdAt but for updates
     * - Will be automatically updated by pre-save middleware
     */
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    /**
     * SCHEMA OPTIONS (Second parameter of mongoose.Schema)
     * These options configure how the schema behaves
     */

    // timestamps: true - Automatically adds createdAt and updatedAt fields
    // Mongoose will manage these fields automatically
    timestamps: true, // Automatically manage createdAt and updatedAt

    // toJSON: { virtuals: true } - Include virtual fields when converting to JSON
    // Virtual fields are computed properties that don't exist in the database
    toJSON: { virtuals: true },

    // toObject: { virtuals: true } - Include virtual fields when converting to plain object
    toObject: { virtuals: true },
  }
);

// ========================================
// VIRTUAL FIELDS
// ========================================

/**
 * Virtual fields are computed properties that don't exist in the database
 * They are calculated on-the-fly when you access them
 * Useful for derived/computed values
 */

/**
 * Display Name Virtual
 * - Simple alias for fullName
 * - Useful if you want to change how names are displayed later
 */
studentSchema.virtual("displayName").get(function () {
  return this.fullName;
});

/**
 * Payment Status Virtual
 * - Computes payment status based on amountPaid and remainingBalance
 * - Returns human-readable payment status
 * - This is calculated every time you access it (not stored in DB)
 */
studentSchema.virtual("paymentStatus").get(function () {
  if (this.remainingBalance === 0) return "Paid in Full";
  if (this.amountPaid === 0) return "Not Paid";
  return "Partially Paid";
});

// ========================================
// MIDDLEWARE (HOOKS)
// ========================================

/**
 * Middleware functions run automatically at certain points in the document lifecycle
 * They allow you to modify data before/after certain operations
 */

/**
 * Pre-save Middleware
 * - Runs BEFORE saving a document to the database
 * - 'this' refers to the document being saved
 * - next() must be called to continue the save operation
 * - Use this to modify data before it's stored
 */
studentSchema.pre("save", function (next) {
  // Recalculate totalCost whenever document is saved
  this.totalCost = this.amountPaid + this.remainingBalance;
  this.updatedAt = new Date();
  next(); // Continue with the save operation
});

/**
 * Pre-update Middleware
 * - Runs BEFORE update operations (updateOne, findOneAndUpdate, etc.)
 * - 'this' refers to the query object, not the document
 * - Use this.set() to modify the update operation
 */
studentSchema.pre(["updateOne", "findOneAndUpdate"], function (next) {
  // Automatically update the updatedAt field on any update
  this.set({ updatedAt: new Date() });
  next(); // Continue with the update operation
});

// ========================================
// DATABASE INDEXES
// ========================================

/**
 * Indexes improve query performance by creating shortcuts to data
 * Think of them like an index in a book - faster to find specific information
 *
 * Index Types:
 * - 1 = Ascending order
 * - -1 = Descending order
 * - "text" = Full-text search index
 */

// Single field indexes - for exact matches and sorting
// Note: email index is automatically created by unique: true, so we don't need to declare it again
studentSchema.index({ fullName: 1 }); // Search by name
studentSchema.index({ courseId: 1 }); // Search by course
studentSchema.index({ certification: 1 }); // Filter by certification status
studentSchema.index({ location: 1 }); // Filter by location
studentSchema.index({ status: 1 }); // Filter by status
studentSchema.index({ createdAt: -1 }); // Sort by creation date (newest first)
studentSchema.index({ createdBy: 1 }); // Filter by creator

// Compound text index for full-text search across multiple fields
// This allows searching across name, email, phone, course, and location simultaneously
studentSchema.index({
  fullName: "text",
  email: "text",
  phoneNo: "text",
  courseId: "text",
  location: "text",
});

// ========================================
// STATIC METHODS
// ========================================

/**
 * Static methods are called on the Model (not individual documents)
 * They are useful for operations that work on multiple documents
 * Usage: Student.findByEmail('john@email.com')
 */

/**
 * Find Student by Email
 * - Static method that can be called on the Student model
 * - Automatically converts email to lowercase for consistent searching
 * - Returns a Promise that resolves to a single student or null
 */
studentSchema.statics.findByEmail = function (email) {
  return this.findOne({ email: email.toLowerCase() });
};

/**
 * Find Students by Course ID
 * - Searches for all students in a specific course
 * - Automatically converts courseId to uppercase
 * - Returns a Promise that resolves to an array of students
 */
studentSchema.statics.findByCourse = function (courseId) {
  return this.find({ courseId: courseId.toUpperCase() });
};

/**
 * Find Students by Location
 * - Uses MongoDB regex for case-insensitive partial matching
 * - $options: "i" makes the search case-insensitive
 * - Returns students whose location contains the search term
 */
studentSchema.statics.findByLocation = function (location) {
  return this.find({ location: { $regex: location, $options: "i" } });
};

/**
 * Get Student Statistics
 * - Uses MongoDB aggregation pipeline to calculate statistics
 * - $group: Groups all documents together (_id: null)
 * - $sum: Counts documents and sums numeric fields
 * - $cond: Conditional logic for counting specific certification statuses
 * - Returns aggregated statistics for dashboard/reporting
 */
studentSchema.statics.getStats = function () {
  return this.aggregate([
    {
      $group: {
        _id: null, // Group all documents together
        totalStudents: { $sum: 1 }, // Count total documents
        totalAmountReceived: { $sum: "$amountPaid" }, // Sum all payments
        totalRemainingBalance: { $sum: "$remainingBalance" }, // Sum all balances
        totalCost: { $sum: "$totalCost" }, // Sum all course costs
        completedStudents: {
          // Count students with "Completed" certification
          $sum: { $cond: [{ $eq: ["$certification", "Completed"] }, 1, 0] },
        },
        inProgressStudents: {
          // Count students with "In Progress" certification
          $sum: { $cond: [{ $eq: ["$certification", "In Progress"] }, 1, 0] },
        },
      },
    },
  ]);
};

// ========================================
// INSTANCE METHODS
// ========================================

/**
 * Instance methods are called on individual documents
 * They are useful for operations that work on a single student record
 * Usage: student.updatePayment(1000, 500)
 */

/**
 * Update Student Payment Information
 * - Instance method called on a specific student document
 * - Updates payment fields and automatically saves to database
 * - Returns a Promise that resolves to the saved document
 */
studentSchema.methods.updatePayment = function (amountPaid, remainingBalance) {
  this.amountPaid = amountPaid;
  this.remainingBalance = remainingBalance;
  // this.save() persists the changes to the database
  return this.save();
};

/**
 * Update Student Certification Status
 * - Instance method to change certification status
 * - Validates against enum values defined in schema
 * - Automatically saves the updated document
 */
studentSchema.methods.updateCertification = function (status) {
  this.certification = status;
  return this.save();
};

// ========================================
// POST-MIDDLEWARE (ERROR HANDLING)
// ========================================

/**
 * Post-validation Middleware
 * - Runs AFTER validation but BEFORE saving
 * - Used to handle validation errors and format them nicely
 * - 'error' parameter contains validation errors if any
 * - 'doc' is the document being validated
 */
studentSchema.post("validate", function (error, doc, next) {
  if (error) {
    // Extract all validation error messages
    const errors = Object.values(error.errors).map((err) => err.message);
    // Create a single error with all messages
    next(new Error(errors.join(", ")));
  } else {
    // No errors, continue with save operation
    next();
  }
});

// ========================================
// EXPORT THE MODEL
// ========================================

/**
 * Create and export the Student model
 * - mongoose.model() creates a model from the schema
 * - First parameter: model name (used for collection name)
 * - Second parameter: schema definition
 * - Collection name will be 'students' (pluralized automatically)
 */
export default mongoose.model("Student", studentSchema);
