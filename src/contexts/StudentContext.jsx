/**
 * Student Context for North Simcoe Driving School
 * 
 * This context manages student data by communicating with the backend API
 * instead of using localStorage. It provides a clean interface for:
 * - Loading students from the database
 * - Creating new students
 * - Updating existing students
 * - Deleting students (soft delete)
 * - Searching and filtering students
 * - Getting statistics
 * 
 * All operations are asynchronous and include proper error handling.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { toast } from '@/components/ui/use-toast';

const StudentContext = createContext();

export const useStudents = () => {
  const context = useContext(StudentContext);
  if (!context) {
    throw new Error('useStudents must be used within a StudentProvider');
  }
  return context;
};

export const StudentProvider = ({ children }) => {
  const { authFetch } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ========================================
  // INITIALIZATION
  // ========================================

  useEffect(() => {
    // Only load students if user is authenticated
    if (authFetch) {
      loadStudents();
    }
  }, [authFetch]);

  // ========================================
  // API CALLS
  // ========================================

  /**
   * Load all students from the backend API
   * Supports pagination, search, and filtering via query parameters
   */
  const loadStudents = async (options = {}) => {
    setLoading(true);
    setError(null);

    try {
      // Build query parameters
      const params = new URLSearchParams();
      if (options.page) params.append('page', options.page);
      if (options.limit) params.append('limit', options.limit);
      if (options.search) params.append('search', options.search);
      if (options.certification) params.append('certification', options.certification);
      if (options.location) params.append('location', options.location);
      if (options.sortBy) params.append('sortBy', options.sortBy);
      if (options.sortOrder) params.append('sortOrder', options.sortOrder);

      const response = await authFetch(`/api/students?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to load students');
      }

      const result = await response.json();
      
      if (result.success) {
        setStudents(result.data);
        return result; // Return full result with pagination info
      } else {
        throw new Error(result.error || 'Failed to load students');
      }
    } catch (err) {
      const errorMessage = err.message || 'Failed to load students';
      setError(errorMessage);
      console.error('Error loading students:', err);
      
      toast({
        title: "Error loading students",
        description: errorMessage,
        className: "error-toast"
      });
      
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Create a new student
   */
  const addStudent = async (studentData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await authFetch('/api/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(studentData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to create student');
      }

      const result = await response.json();
      
      if (result.success) {
        // Add the new student to the current list
        setStudents(prevStudents => [result.data, ...prevStudents]);
        
        toast({
          title: "Student created",
          description: `${result.data.fullName} has been added successfully.`,
          className: "success-toast"
        });
        
        return result.data;
      } else {
        throw new Error(result.error || 'Failed to create student');
      }
    } catch (err) {
      const errorMessage = err.message || 'Failed to create student';
      setError(errorMessage);
      console.error('Error creating student:', err);
      
      toast({
        title: "Error creating student",
        description: errorMessage,
        className: "error-toast"
      });
      
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Update an existing student
   */
  const updateStudent = async (id, studentData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await authFetch(`/api/students/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(studentData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to update student');
      }

      const result = await response.json();
      
      if (result.success) {
        // Update the student in the current list
        setStudents(prevStudents => 
          prevStudents.map(student => 
            student._id === id || student.id === id ? result.data : student
          )
        );
        
        toast({
          title: "Student updated",
          description: `${result.data.fullName} has been updated successfully.`,
          className: "success-toast"
        });
        
        return result.data;
      } else {
        throw new Error(result.error || 'Failed to update student');
      }
    } catch (err) {
      const errorMessage = err.message || 'Failed to update student';
      setError(errorMessage);
      console.error('Error updating student:', err);
      
      toast({
        title: "Error updating student",
        description: errorMessage,
        className: "error-toast"
      });
      
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Delete a student (soft delete - sets status to 'Archived')
   */
  const deleteStudent = async (id) => {
    setLoading(true);
    setError(null);

    try {
      const response = await authFetch(`/api/students/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to delete student');
      }

      const result = await response.json();
      
      if (result.success) {
        // Remove the student from the current list
        setStudents(prevStudents => 
          prevStudents.filter(student => student._id !== id && student.id !== id)
        );
        
        toast({
          title: "Student deleted",
          description: "Student has been removed successfully.",
          className: "success-toast"
        });
        
        return true;
      } else {
        throw new Error(result.error || 'Failed to delete student');
      }
    } catch (err) {
      const errorMessage = err.message || 'Failed to delete student';
      setError(errorMessage);
      console.error('Error deleting student:', err);
      
      toast({
        title: "Error deleting student",
        description: errorMessage,
        className: "error-toast"
      });
      
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Search students using the backend API
   */
  const searchStudents = async (query) => {
    if (!query) {
      // If no query, return all students
      return students;
    }

    try {
      const response = await authFetch(`/api/students/search/${encodeURIComponent(query)}`);
      
      if (!response.ok) {
        throw new Error('Search failed');
      }

      const result = await response.json();
      
      if (result.success) {
        return result.data;
      } else {
        throw new Error(result.error || 'Search failed');
      }
    } catch (err) {
      console.error('Error searching students:', err);
      // Fallback to local search if API fails
      const lowercaseQuery = query.toLowerCase();
      return students.filter(student =>
        student.fullName.toLowerCase().includes(lowercaseQuery) ||
        student.email.toLowerCase().includes(lowercaseQuery) ||
        student.phoneNo.toLowerCase().includes(lowercaseQuery)
      );
    }
  };

  /**
   * Get student statistics from the backend
   */
  const getStats = async () => {
    try {
      const response = await authFetch('/api/students/stats');
      
      if (!response.ok) {
        throw new Error('Failed to load statistics');
      }

      const result = await response.json();
      
      if (result.success) {
        return result.data;
      } else {
        throw new Error(result.error || 'Failed to load statistics');
      }
    } catch (err) {
      console.error('Error loading stats:', err);
      // Fallback to local calculation if API fails
      const totalStudents = students.length;
      const totalAmountReceived = students.reduce((sum, student) => sum + (student.amountPaid || 0), 0);
      const totalRemainingBalance = students.reduce((sum, student) => sum + (student.remainingBalance || 0), 0);
      
      return {
        totalStudents,
        totalAmountReceived,
        totalRemainingBalance,
        totalCost: totalAmountReceived + totalRemainingBalance,
        completedStudents: students.filter(s => s.certification === 'Completed').length,
        inProgressStudents: students.filter(s => s.certification === 'In Progress').length
      };
    }
  };

  /**
   * Refresh students data from the server
   */
  const refreshStudents = () => {
    return loadStudents();
  };

  /**
   * Get a single student by ID
   */
  const getStudentById = async (id) => {
    try {
      const response = await authFetch(`/api/students/${id}`);
      
      if (!response.ok) {
        throw new Error('Student not found');
      }

      const result = await response.json();
      
      if (result.success) {
        return result.data;
      } else {
        throw new Error(result.error || 'Student not found');
      }
    } catch (err) {
      console.error('Error loading student:', err);
      throw err;
    }
  };

  // ========================================
  // CONTEXT VALUE
  // ========================================

  const value = {
    // State
    students,
    loading,
    error,
    
    // Actions
    loadStudents,
    addStudent,
    updateStudent,
    deleteStudent,
    searchStudents,
    getStats,
    refreshStudents,
    getStudentById,
    
    // Legacy compatibility (for existing components)
    saveStudents: refreshStudents, // Map to refreshStudents for compatibility
  };

  return (
    <StudentContext.Provider value={value}>
      {children}
    </StudentContext.Provider>
  );
};