
    import React, { useState, useMemo } from 'react';
    import { Helmet } from 'react-helmet';
    import { motion } from 'framer-motion';
    import { DollarSign, Calendar } from 'lucide-react';
    import { useStudents } from '@/contexts/StudentContext';
    import {
      Select,
      SelectContent,
      SelectItem,
      SelectTrigger,
      SelectValue,
    } from "@/components/ui/select";
    
    const YearlyReport = () => {
      const { students } = useStudents();
      const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
    
      const availableYears = useMemo(() => {
        const years = new Set(students.map(s => new Date(s.createdAt).getFullYear().toString()));
        const currentYear = new Date().getFullYear().toString();
        if (!years.has(currentYear)) {
          years.add(currentYear);
        }
        return Array.from(years).sort((a, b) => b.localeCompare(a));
      }, [students]);
    
      const yearlyTotal = useMemo(() => {
        if (!selectedYear) return 0;
        return students
          .filter(s => new Date(s.createdAt).getFullYear().toString() === selectedYear)
          .reduce((total, student) => total + student.amountPaid, 0);
      }, [students, selectedYear]);
    
      const handleYearChange = (year) => {
        setSelectedYear(year);
      };
    
      return (
        <>
          <Helmet>
            <title>Yearly Report - Student Management</title>
          </Helmet>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Yearly Report</h1>
                <p className="text-muted-foreground">Review total amounts collected per year.</p>
              </div>
            </div>
    
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="stats-card"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-foreground">Filter by Year</h3>
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Calendar className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <Select onValueChange={handleYearChange} defaultValue={selectedYear}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a year" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableYears.map(year => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </motion.div>
    
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                className="stats-card col-span-1 lg:col-span-2"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">Total Amount Received</h3>
                    <p className="text-muted-foreground">For the year {selectedYear}</p>
                  </div>
                  <div className="p-2 bg-green-500/10 rounded-lg">
                    <DollarSign className="h-6 w-6 text-green-500" />
                  </div>
                </div>
                <p className="text-4xl font-bold text-green-500">
                  ${yearlyTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </motion.div>
            </div>
            
            {students.filter(s => new Date(s.createdAt).getFullYear().toString() === selectedYear).length === 0 && (
                <div className="text-center py-10 border-2 border-dashed rounded-lg">
                    <h2 className="text-xl font-medium text-muted-foreground">No data available for {selectedYear}</h2>
                    <p className="text-muted-foreground mt-2">Please select another year or add student records.</p>
                </div>
            )}
    
          </motion.div>
        </>
      );
    };
    
    export default YearlyReport;
  