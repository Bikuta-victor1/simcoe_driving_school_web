
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, User, Mail, Phone, BookOpen, Package, MapPin, DollarSign, FileText, Award, Folder, StickyNote } from 'lucide-react';
import { useStudents } from '@/contexts/StudentContext';
import { toast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';

const StudentModal = ({ isOpen, onClose, student, mode }) => {
  const { addStudent, updateStudent } = useStudents();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNo: '',
    courseId: '',
    package: '',
    location: '',
    amountPaid: 0,
    remainingBalance: 0,
    licenseNo: '',
    certification: 'In Progress',
    cabinetFileNo: '',
    additionalNotes: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (student && mode === 'edit') {
      setFormData(student);
    } else {
      setFormData({
        fullName: '',
        email: '',
        phoneNo: '',
        courseId: '',
        package: '',
        location: '',
        amountPaid: 0,
        remainingBalance: 0,
        licenseNo: '',
        certification: 'In Progress',
        cabinetFileNo: '',
        additionalNotes: ''
      });
    }
  }, [student, mode, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === 'edit') {
        updateStudent(student.id, formData);
        toast({
          title: "Student updated",
          description: `${formData.fullName} has been updated successfully.`,
          className: "success-toast"
        });
      } else {
        addStudent(formData);
        toast({
          title: "Student added",
          description: `${formData.fullName} has been added successfully.`,
          className: "success-toast"
        });
      }
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        className: "error-toast"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'amountPaid' || name === 'remainingBalance' ? Number(value) || 0 : value
    }));
  };

  if (!isOpen) return null;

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
            <h2 className="text-2xl font-bold gradient-text">
              {mode === 'edit' ? 'Edit Student' : 'Add New Student'}
            </h2>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5 text-muted-foreground" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  <User className="inline h-4 w-4 mr-1" />
                  Full Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="form-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  <Mail className="inline h-4 w-4 mr-1" />
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="form-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  <Phone className="inline h-4 w-4 mr-1" />
                  Phone No.
                </label>
                <input
                  type="tel"
                  name="phoneNo"
                  value={formData.phoneNo}
                  onChange={handleChange}
                  className="form-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  <BookOpen className="inline h-4 w-4 mr-1" />
                  Course ID
                </label>
                <input
                  type="text"
                  name="courseId"
                  value={formData.courseId}
                  onChange={handleChange}
                  className="form-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  <Package className="inline h-4 w-4 mr-1" />
                  Package
                </label>
                <input
                  type="text"
                  name="package"
                  value={formData.package}
                  onChange={handleChange}
                  className="form-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  <MapPin className="inline h-4 w-4 mr-1" />
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="form-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  <DollarSign className="inline h-4 w-4 mr-1" />
                  Amount Paid
                </label>
                <input
                  type="number"
                  name="amountPaid"
                  value={formData.amountPaid}
                  onChange={handleChange}
                  className="form-field"
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  <DollarSign className="inline h-4 w-4 mr-1" />
                  Remaining Balance
                </label>
                <input
                  type="number"
                  name="remainingBalance"
                  value={formData.remainingBalance}
                  onChange={handleChange}
                  className="form-field"
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  <FileText className="inline h-4 w-4 mr-1" />
                  License No.
                </label>
                <input
                  type="text"
                  name="licenseNo"
                  value={formData.licenseNo}
                  onChange={handleChange}
                  className="form-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  <Award className="inline h-4 w-4 mr-1" />
                  Certification
                </label>
                <select
                  name="certification"
                  value={formData.certification}
                  onChange={handleChange}
                  className="form-field"
                >
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="On Hold">On Hold</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  <Folder className="inline h-4 w-4 mr-1" />
                  Cabinet File No.
                </label>
                <input
                  type="text"
                  name="cabinetFileNo"
                  value={formData.cabinetFileNo}
                  onChange={handleChange}
                  className="form-field"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-2">
                <StickyNote className="inline h-4 w-4 mr-1" />
                Additional Notes
              </label>
              <textarea
                name="additionalNotes"
                value={formData.additionalNotes}
                onChange={handleChange}
                rows={3}
                className="form-field resize-none"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                onClick={onClose}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="loading-spinner"></div>
                    {mode === 'edit' ? 'Updating...' : 'Adding...'}
                  </div>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    {mode === 'edit' ? 'Update Student' : 'Add Student'}
                  </>
                )}
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default StudentModal;
