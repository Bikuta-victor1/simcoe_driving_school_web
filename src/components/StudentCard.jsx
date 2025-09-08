
import React from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, DollarSign } from 'lucide-react';

const StudentCard = ({ student }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="glass-effect rounded-lg p-4 border"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-foreground text-lg">{student.fullName}</h3>
          <p className="text-primary text-sm font-medium">{student.courseId}</p>
          
          <div className="mt-3 space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="h-4 w-4" />
              <span>{student.email}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="h-4 w-4" />
              <span>{student.phoneNo}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>{student.location}</span>
            </div>
          </div>
        </div>
        
        <div className="text-right">
          <div className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm font-medium">
            <DollarSign className="h-4 w-4" />
            <span>{student.amountPaid}</span>
          </div>
          {student.remainingBalance > 0 && (
            <div className="text-orange-500 dark:text-orange-400 text-sm">
              Balance: ${student.remainingBalance}
            </div>
          )}
          <span className={`inline-block mt-2 px-2 py-1 rounded-full text-xs font-medium ${
            student.certification === 'Completed' 
              ? 'bg-green-500/10 text-green-600 dark:text-green-400' 
              : 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
          }`}>
            {student.certification}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default StudentCard;
