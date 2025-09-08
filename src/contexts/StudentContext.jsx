import React, { createContext, useContext, useState, useEffect } from 'react';

const StudentContext = createContext();

export const useStudents = () => {
  const context = useContext(StudentContext);
  if (!context) {
    throw new Error('useStudents must be used within a StudentProvider');
  }
  return context;
};

export const StudentProvider = ({ children }) => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = () => {
    const savedStudents = localStorage.getItem('students');
    if (savedStudents) {
      setStudents(JSON.parse(savedStudents));
    } else {
      // Initialize with sample data
      const sampleStudents = [
        {
          id: 1,
          fullName: 'John Smith',
          email: 'john.smith@email.com',
          phoneNo: '(705) 555-0123',
          courseId: 'BDE-001',
          package: 'Standard Package',
          location: 'Barrie',
          amountPaid: 800,
          remainingBalance: 200,
          licenseNo: 'S1234567890',
          certification: 'In Progress',
          cabinetFileNo: 'CF-001',
          additionalNotes: 'Excellent progress, ready for road test',
          createdAt: new Date().toISOString()
        },
        {
          id: 2,
          fullName: 'Sarah Johnson',
          email: 'sarah.johnson@email.com',
          phoneNo: '(705) 555-0124',
          courseId: 'BDE-002',
          package: 'Premium Package',
          location: 'Orillia',
          amountPaid: 1200,
          remainingBalance: 0,
          licenseNo: 'S2345678901',
          certification: 'Completed',
          cabinetFileNo: 'CF-002',
          additionalNotes: 'Successfully completed all requirements',
          createdAt: new Date().toISOString()
        }
      ];
      setStudents(sampleStudents);
      localStorage.setItem('students', JSON.stringify(sampleStudents));
    }
  };

  const saveStudents = (updatedStudents) => {
    setStudents(updatedStudents);
    localStorage.setItem('students', JSON.stringify(updatedStudents));
  };

  const addStudent = (studentData) => {
    const newStudent = {
      ...studentData,
      id: Date.now(),
      createdAt: new Date().toISOString()
    };
    const updatedStudents = [...students, newStudent];
    saveStudents(updatedStudents);
    return newStudent;
  };

  const updateStudent = (id, studentData) => {
    const updatedStudents = students.map(student =>
      student.id === id ? { ...student, ...studentData } : student
    );
    saveStudents(updatedStudents);
  };

  const deleteStudent = (id) => {
    const updatedStudents = students.filter(student => student.id !== id);
    saveStudents(updatedStudents);
  };

  const searchStudents = (query) => {
    if (!query) return students;
    
    const lowercaseQuery = query.toLowerCase();
    return students.filter(student =>
      student.fullName.toLowerCase().includes(lowercaseQuery) ||
      student.email.toLowerCase().includes(lowercaseQuery) ||
      student.phoneNo.toLowerCase().includes(lowercaseQuery)
    );
  };

  const getStats = () => {
    const totalStudents = students.length;
    const totalAmountReceived = students.reduce((sum, student) => sum + student.amountPaid, 0);
    const totalRemainingBalance = students.reduce((sum, student) => sum + student.remainingBalance, 0);
    
    return {
      totalStudents,
      totalAmountReceived,
      totalRemainingBalance
    };
  };

  const value = {
    students,
    loading,
    addStudent,
    updateStudent,
    deleteStudent,
    searchStudents,
    getStats,
    saveStudents
  };

  return (
    <StudentContext.Provider value={value}>
      {children}
    </StudentContext.Provider>
  );
};