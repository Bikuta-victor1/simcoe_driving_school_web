
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Mail, Phone, BookOpen, Package, MapPin, DollarSign, FileText, Award, Folder, StickyNote, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';

const StudentViewModal = ({ isOpen, onClose, student }) => {
  if (!isOpen || !student) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const fields = [
    { label: 'Full Name', value: student.fullName, icon: User },
    { label: 'Email', value: student.email, icon: Mail },
    { label: 'Phone No.', value: student.phoneNo, icon: Phone },
    { label: 'Course ID', value: student.courseId, icon: BookOpen },
    { label: 'Package', value: student.package, icon: Package },
    { label: 'Location', value: student.location, icon: MapPin },
    { label: 'Amount Paid', value: `$${student.amountPaid}`, icon: DollarSign, color: 'text-green-600 dark:text-green-400' },
    { label: 'Remaining Balance', value: `$${student.remainingBalance}`, icon: DollarSign, color: 'text-orange-500 dark:text-orange-400' },
    { label: 'License No.', value: student.licenseNo || 'Not provided', icon: FileText },
    { label: 'Certification', value: student.certification, icon: Award, color: student.certification === 'Completed' ? 'text-green-600 dark:text-green-400' : 'text-blue-600 dark:text-blue-400' },
    { label: 'Cabinet File No.', value: student.cabinetFileNo || 'Not assigned', icon: Folder },
    { label: 'Created Date', value: formatDate(student.createdAt), icon: Calendar }
  ];

  return (
    <AnimatePresence>
      <div className="modal-overlay">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="modal-content"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold gradient-text">Student Details</h2>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5 text-muted-foreground" />
            </Button>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {fields.map((field, index) => (
                <motion.div
                  key={field.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="glass-effect rounded-lg p-4"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <field.icon className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium text-muted-foreground">{field.label}</span>
                  </div>
                  <p className={`font-semibold ${field.color || 'text-foreground'}`}>
                    {field.value}
                  </p>
                </motion.div>
              ))}
            </div>

            {student.additionalNotes && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="glass-effect rounded-lg p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <StickyNote className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-muted-foreground">Additional Notes</span>
                </div>
                <p className="text-foreground whitespace-pre-wrap">{student.additionalNotes}</p>
              </motion.div>
            )}

            <div className="flex justify-end pt-4">
              <Button
                onClick={onClose}
                className="btn-primary px-8"
              >
                Close
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default StudentViewModal;
