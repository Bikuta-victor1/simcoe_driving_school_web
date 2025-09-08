
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { 
  Users, 
  DollarSign, 
  AlertCircle, 
  Search,
  TrendingUp
} from 'lucide-react';
import { useStudents } from '@/contexts/StudentContext';
import StudentCard from '@/components/StudentCard';
import { Input } from '@/components/ui/input';

const Dashboard = () => {
  const { students, searchStudents, getStats } = useStudents();
  const [searchQuery, setSearchQuery] = useState('');
  const stats = getStats();
  
  const filteredStudents = searchStudents(searchQuery);
  const recentStudents = students.slice(-5).reverse();

  const statCards = [
    {
      title: 'Total Students',
      value: stats.totalStudents,
      icon: Users,
      bgColor: 'bg-blue-500/10',
      textColor: 'text-blue-500 dark:text-blue-400'
    },
    {
      title: 'Amount Received',
      value: `$${stats.totalAmountReceived.toLocaleString()}`,
      icon: DollarSign,
      bgColor: 'bg-green-500/10',
      textColor: 'text-green-500 dark:text-green-400'
    },
    {
      title: 'Remaining Balance',
      value: `$${stats.totalRemainingBalance.toLocaleString()}`,
      icon: AlertCircle,
      bgColor: 'bg-orange-500/10',
      textColor: 'text-orange-500 dark:text-orange-400'
    }
  ];

  return (
    <>
      <Helmet>
        <title>Dashboard - North Simcoe Driving School</title>
        <meta name="description" content="Student management dashboard with analytics, search functionality, and recent student activity." />
      </Helmet>

      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold gradient-text">Dashboard</h1>
            <p className="text-muted-foreground mt-2">Welcome to your student management overview</p>
          </div>
          
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search students by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 rounded-full"
            />
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="stats-card"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">{stat.title}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.textColor}`} />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-500 dark:text-green-400" />
                <span className="text-sm text-green-500 dark:text-green-400">Active</span>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="xl:col-span-3"
          >
            <div className="glass-effect rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-foreground">
                  {searchQuery ? 'Search Results' : 'Recent Students'}
                </h2>
                <span className="text-sm text-muted-foreground">
                  {searchQuery ? filteredStudents.length : recentStudents.length} students
                </span>
              </div>
              
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {(searchQuery ? filteredStudents : recentStudents).map((student) => (
                  <StudentCard key={student.id} student={student} />
                ))}
                
                {(searchQuery ? filteredStudents : recentStudents).length === 0 && (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      {searchQuery ? 'No students found matching your search.' : 'No students yet.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
