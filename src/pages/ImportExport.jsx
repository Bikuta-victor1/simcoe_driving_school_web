
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { 
  Upload, 
  Download, 
  FileSpreadsheet, 
  AlertCircle,
  CheckCircle,
  Users,
  Database
} from 'lucide-react';
import { useStudents } from '@/contexts/StudentContext';
import { toast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import * as XLSX from 'xlsx';

const ImportExport = () => {
  const { students, saveStudents } = useStudents();
  const [importing, setImporting] = useState(false);
  const [importResults, setImportResults] = useState(null);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setImporting(true);
    setImportResults(null);

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      const importedStudents = jsonData.map((row, index) => ({
        id: Date.now() + index,
        fullName: row['Full Name'] || row['fullName'] || '',
        email: row['Email'] || row['email'] || '',
        phoneNo: String(row['Phone No'] || row['phoneNo'] || ''),
        courseId: row['Course ID'] || row['courseId'] || '',
        package: row['Package'] || row['package'] || '',
        location: row['Location'] || row['location'] || '',
        amountPaid: Number(row['Amount Paid'] || row['amountPaid'] || 0),
        remainingBalance: Number(row['Remaining Balance'] || row['remainingBalance'] || 0),
        licenseNo: row['License No'] || row['licenseNo'] || '',
        certification: row['Certification'] || row['certification'] || 'In Progress',
        cabinetFileNo: row['Cabinet File No'] || row['cabinetFileNo'] || '',
        additionalNotes: row['Additional Notes'] || row['additionalNotes'] || '',
        createdAt: new Date().toISOString()
      }));

      const updatedStudents = [...students, ...importedStudents];
      saveStudents(updatedStudents);

      setImportResults({
        success: true,
        imported: importedStudents.length,
        total: updatedStudents.length
      });

      toast({
        title: "Import successful!",
        description: `Successfully imported ${importedStudents.length} students.`,
        className: "success-toast"
      });

    } catch (error) {
      setImportResults({
        success: false,
        error: error.message
      });

      toast({
        title: "Import failed",
        description: "There was an error importing the file. Please check the format.",
        className: "error-toast"
      });
    } finally {
      setImporting(false);
      event.target.value = '';
    }
  };

  const exportAllStudents = () => {
    if (students.length === 0) {
      toast({
        title: "No data to export",
        description: "Add some students first before exporting.",
        className: "info-toast"
      });
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(students.map(student => ({
      'Full Name': student.fullName,
      'Email': student.email,
      'Phone No': student.phoneNo,
      'Course ID': student.courseId,
      'Package': student.package,
      'Location': student.location,
      'Amount Paid': student.amountPaid,
      'Remaining Balance': student.remainingBalance,
      'License No': student.licenseNo,
      'Certification': student.certification,
      'Cabinet File No': student.cabinetFileNo,
      'Additional Notes': student.additionalNotes
    })));

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');
    XLSX.writeFile(workbook, `students_export_${new Date().toISOString().split('T')[0]}.xlsx`);
    
    toast({
      title: "Export successful!",
      description: `Exported ${students.length} students to Excel file.`,
      className: "success-toast"
    });
  };

  const downloadTemplate = () => {
    const template = [{
      'Full Name': 'John Doe',
      'Email': 'john.doe@email.com',
      'Phone No': '705-555-0123',
      'Course ID': 'BDE-001',
      'Package': 'Standard Package',
      'Location': 'Barrie',
      'Amount Paid': 800,
      'Remaining Balance': 200,
      'License No': 'S1234567890',
      'Certification': 'In Progress',
      'Cabinet File No': 'CF-001',
      'Additional Notes': 'Sample student record'
    }];

    const worksheet = XLSX.utils.json_to_sheet(template);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Template');
    XLSX.writeFile(workbook, 'student_import_template.xlsx');
    
    toast({
      title: "Template downloaded",
      description: "Use this template to format your student data for import.",
      className: "info-toast"
    });
  };

  return (
    <>
      <Helmet>
        <title>Import/Export - North Simcoe Driving School</title>
        <meta name="description" content="Import student data from Excel files and export existing student records for backup or analysis." />
      </Helmet>

      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold gradient-text">Import/Export</h1>
          <p className="text-muted-foreground mt-2">Manage your student data with Excel files</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-effect rounded-xl p-8"
          >
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
                <Upload className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Import Students</h2>
              <p className="text-muted-foreground">Upload an Excel file to import student data</p>
            </div>

            <div className="space-y-4">
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                <FileSpreadsheet className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  Drag and drop your Excel file here, or click to browse
                </p>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                  disabled={importing}
                />
                <label
                  htmlFor="file-upload"
                  className={`btn-primary cursor-pointer inline-block ${importing ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {importing ? (
                    <div className="flex items-center gap-2">
                      <div className="loading-spinner"></div>
                      Importing...
                    </div>
                  ) : (
                    'Choose File'
                  )}
                </label>
              </div>

              <Button
                onClick={downloadTemplate}
                variant="outline"
                className="w-full"
              >
                <Download className="h-4 w-4 mr-2" />
                Download Template
              </Button>

              {importResults && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 rounded-lg border ${
                    importResults.success 
                      ? 'bg-green-500/10 border-green-500/20' 
                      : 'bg-red-500/10 border-red-500/20'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    {importResults.success ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-red-500" />
                    )}
                    <span className={`font-medium ${
                      importResults.success ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {importResults.success ? 'Import Successful' : 'Import Failed'}
                    </span>
                  </div>
                  {importResults.success ? (
                    <p className="text-sm text-muted-foreground">
                      Imported {importResults.imported} students. Total: {importResults.total}
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground">{importResults.error}</p>
                  )}
                </motion.div>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-effect rounded-xl p-8"
          >
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500/10 rounded-full mb-4">
                <Download className="h-8 w-8 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Export Students</h2>
              <p className="text-muted-foreground">Download your student data as Excel file</p>
            </div>

            <div className="space-y-6">
              <div className="stats-card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm">Total Students</p>
                    <p className="text-2xl font-bold text-foreground">{students.length}</p>
                  </div>
                  <Users className="h-8 w-8 text-primary" />
                </div>
              </div>

              <Button
                onClick={exportAllStudents}
                className="btn-primary w-full"
                disabled={students.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Export All Students
              </Button>

              <div className="p-4 bg-accent rounded-lg border">
                <div className="flex items-start gap-3">
                  <Database className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="text-primary font-medium text-sm">Export Information</p>
                    <p className="text-muted-foreground text-sm mt-1">
                      The exported file will contain all student information including personal details, 
                      course information, payment records, and additional notes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-effect rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-foreground mb-4">Import Guidelines</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-foreground font-medium mb-2">Required Columns</h4>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>Full Name</li>
                <li>Email</li>
                <li>Phone No</li>
                <li>Course ID</li>
                <li>Package</li>
                <li>Location</li>
              </ul>
            </div>
            <div>
              <h4 className="text-foreground font-medium mb-2">Optional Columns</h4>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>Amount Paid (default: 0)</li>
                <li>Remaining Balance (default: 0)</li>
                <li>License No</li>
                <li>Certification (default: In Progress)</li>
                <li>Cabinet File No</li>
                <li>Additional Notes</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default ImportExport;
