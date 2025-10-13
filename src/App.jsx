
    import React from 'react';
    import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
    import { Helmet } from 'react-helmet';
    import { Toaster } from '@/components/ui/toaster';
    import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { StudentProvider } from '@/contexts/StudentContext';
    import Login from '@/pages/Login';
    import Dashboard from '@/pages/Dashboard';
    import Students from '@/pages/Students';
    import ImportExport from '@/pages/ImportExport';
    import YearlyReport from '@/pages/YearlyReport';
    import Layout from '@/components/Layout';
    
    function ProtectedRoute({ children }) {
      const { isAuthenticated } = useAuth();
      return isAuthenticated ? children : <Navigate to="/login" replace />;
    }
    
    function PublicRoute({ children }) {
      const { isAuthenticated } = useAuth();
      return !isAuthenticated ? children : <Navigate to="/dashboard" replace />;
    }
    
    function App() {
      return (
        <AuthProvider>
          <Router>
            <Helmet>
              <title>Student Management System - North Simcoe Driving School</title>
              <meta name="description" content="Comprehensive student management system for North Simcoe Driving School with dashboard, student records, and import/export functionality." />
            </Helmet>
            <div className="min-h-screen bg-background text-foreground">
              <Routes>
                <Route 
                  path="/login" 
                  element={
                    <PublicRoute>
                      <Login />
                    </PublicRoute>
                  } 
                />
                <Route 
                  path="/" 
                  element={
                    <ProtectedRoute>
                      <StudentProvider>
                        <Layout />
                      </StudentProvider>
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/dashboard" replace />} />
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="students" element={<Students />} />
                  <Route path="import-export" element={<ImportExport />} />
                  <Route path="yearly-report" element={<YearlyReport />} />
                </Route>
              </Routes>
              <Toaster />
            </div>
          </Router>
        </AuthProvider>
      );
    }
    
    export default App;
  