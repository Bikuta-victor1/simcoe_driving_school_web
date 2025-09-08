
import React from 'react';

const StudentPrintView = React.forwardRef(({ student }, ref) => {
  if (!student) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const Field = ({ label, value }) => (
    <div className="py-2 border-b border-gray-200">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-base font-medium text-black">{value}</p>
    </div>
  );

  return (
    <div ref={ref} className="p-10 bg-white text-black font-sans">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-800">North Simcoe Driving School</h1>
        <p className="text-xl text-gray-600 mt-1">Student Information Sheet</p>
      </header>

      <main>
        <section className="mb-6">
          <h2 className="text-xl font-semibold border-b-2 border-gray-300 pb-2 mb-4 text-gray-700">Personal & Course Details</h2>
          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            <Field label="Full Name" value={student.fullName} />
            <Field label="Course ID" value={student.courseId} />
            <Field label="Email" value={student.email} />
            <Field label="Package" value={student.package} />
            <Field label="Phone No." value={student.phoneNo} />
            <Field label="Location" value={student.location} />
          </div>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold border-b-2 border-gray-300 pb-2 mb-4 text-gray-700">Financial Information</h2>
          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            <Field label="Amount Paid" value={`$${student.amountPaid}`} />
            <Field label="Remaining Balance" value={`$${student.remainingBalance}`} />
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold border-b-2 border-gray-300 pb-2 mb-4 text-gray-700">Official Records</h2>
          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            <Field label="License No." value={student.licenseNo || 'Not provided'} />
            <Field label="Certification Status" value={student.certification} />
            <Field label="Cabinet File No." value={student.cabinetFileNo || 'Not assigned'} />
            <Field label="Record Created On" value={formatDate(student.createdAt)} />
          </div>
        </section>

        {student.additionalNotes && (
          <section className="mt-6">
            <h2 className="text-xl font-semibold border-b-2 border-gray-300 pb-2 mb-4 text-gray-700">Additional Notes</h2>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-base text-gray-800 whitespace-pre-wrap">{student.additionalNotes}</p>
            </div>
          </section>
        )}
      </main>

      <footer className="mt-12 pt-4 border-t-2 border-gray-300 text-center">
        <p className="text-sm text-gray-500">
          Generated on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </footer>
    </div>
  );
});

StudentPrintView.displayName = 'StudentPrintView';

export default StudentPrintView;
