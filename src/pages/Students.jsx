
    import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  Printer
} from 'lucide-react';
import { useStudents } from '@/contexts/StudentContext';
import { toast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import StudentModal from '@/components/StudentModal';
import StudentViewModal from '@/components/StudentViewModal';
import StudentPrintView from '@/components/StudentPrintView';
import { useReactToPrint } from 'react-to-print';

const Students = () => {
  const { students, searchStudents, deleteStudent } = useStudents();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentToPrint, setStudentToPrint] = useState(null);
  const [modalMode, setModalMode] = useState('add');

  const printComponentRef = useRef();

  const handlePrint = useReactToPrint({
    content: () => printComponentRef.current,
    onAfterPrint: () => setStudentToPrint(null),
  });

  const triggerPrint = (student) => {
    setStudentToPrint(student);
  };

  const filteredStudents = searchStudents(searchQuery);

  const handleAddStudent = () => {
    setSelectedStudent(null);
    setModalMode('add');
    setIsModalOpen(true);
  };

  const handleEditStudent = (student) => {
    setSelectedStudent(student);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const handleViewStudent = (student) => {
    setSelectedStudent(student);
    setIsViewModalOpen(true);
  };

  const handleDeleteStudent = (student) => {
    if (window.confirm(`Are you sure you want to delete ${student.fullName}?`)) {
      deleteStudent(student.id);
      toast({
        title: "Student deleted",
        description: `${student.fullName} has been removed from the system.`,
        className: "success-toast"
      });
    }
  };

  const PrintWrapper = ({ children }) => {
    React.useEffect(() => {
      if (studentToPrint) {
        handlePrint();
      }
    }, [studentToPrint]);
    return <>{children}</>;
  };

  return (
    <PrintWrapper>
      <Helmet>
        <title>Students - North Simcoe Driving School</title>
        <meta name="description" content="Manage student records, add new students, edit existing information, and view detailed student profiles." />
      </Helmet>

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold gradient-text">Students</h1>
            <p className="text-muted-foreground mt-2">Manage your student records</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-bar pl-12"
              />
            </div>
            
            <div className="flex gap-2">
              <Button
                onClick={handleAddStudent}
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Student
              </Button>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-effect rounded-xl overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-accent/50">
                <tr>
                  <th className="text-left p-4 font-semibold text-muted-foreground">Name</th>
                  <th className="text-left p-4 font-semibold text-muted-foreground">Contact</th>
                  <th className="text-left p-4 font-semibold text-muted-foreground">Course</th>
                  <th className="text-left p-4 font-semibold text-muted-foreground">Payment</th>
                  <th className="text-left p-4 font-semibold text-muted-foreground">Status</th>
                  <th className="text-left p-4 font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student, index) => (
                  <motion.tr
                    key={student.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="table-row"
                  >
                    <td className="p-4">
                      <div className="font-medium text-foreground">{student.fullName}</div>
                      <div className="text-sm text-muted-foreground">{student.location}</div>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">
                      <div>{student.email}</div>
                      <div>{student.phoneNo}</div>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">
                      <div>{student.courseId}</div>
                      <div>{student.package}</div>
                    </td>
                    <td className="p-4 text-sm">
                      <div className="text-green-600 dark:text-green-400">Paid: ${student.amountPaid}</div>
                      <div className="text-orange-500 dark:text-orange-400">Due: ${student.remainingBalance}</div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        student.certification === 'Completed' 
                          ? 'bg-green-500/10 text-green-600 dark:text-green-400' 
                          : 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                      }`}>
                        {student.certification}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleViewStudent(student)}>
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleEditStudent(student)}>
                          <Edit className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => triggerPrint(student)}>
                          <Printer className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteStudent(student)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            
            {filteredStudents.length === 0 && (
              <div className="text-center py-12">
                <div className="text-muted-foreground mb-4">
                  {searchQuery ? 'No students found matching your search.' : 'No students yet.'}
                </div>
                {!searchQuery && (
                  <Button
                    onClick={handleAddStudent}
                    className="btn-primary"
                  >
                    Add Your First Student
                  </Button>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <StudentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        student={selectedStudent}
        mode={modalMode}
      />

      <StudentViewModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        student={selectedStudent}
      />

      <div style={{ display: "none" }}>
        {studentToPrint && <StudentPrintView ref={printComponentRef} student={studentToPrint} />}
      </div>
    </PrintWrapper>
  );
};

export default Students;
  