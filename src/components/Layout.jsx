
import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { StudentProvider } from '@/contexts/StudentContext';

const Layout = () => {
  return (
    <StudentProvider>
      <div className="flex min-h-screen bg-background">
        <Sidebar />
        <div className="flex flex-col flex-1 md:ml-64">
          <Header />
          <main className="flex-1 p-4 md:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </StudentProvider>
  );
};

export default Layout;
