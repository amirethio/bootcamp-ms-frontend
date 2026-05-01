import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { rosterService } from '@/api/services/roster.service';
import { attendanceService } from '@/api/services/attendance.service';
import { Search, Loader2, CheckCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

interface ManualAttendanceAddProps {
  sessionId: string;
  bootcampId: string;
}


export const ManualAttendanceAdd = ({ sessionId, bootcampId }: ManualAttendanceAddProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingStudentId, setPendingStudentId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Fetch enrolled students
  const { data: enrolledStudents, isLoading } = useQuery({
    queryKey: ['roster', bootcampId],
    queryFn: () => rosterService.listStudents(bootcampId),
  });

  // Mark attendance mutation
  const markMutation = useMutation({
    mutationFn: ({ studentId, status }: { studentId: string; status: 'Present' | 'Late' }) =>
      attendanceService.markIndividual(sessionId, studentId, status, 'Manually added by instructor'),
    onMutate: (variables) => {
      setPendingStudentId(variables.studentId);
    },
    onSettled: () => {
      setPendingStudentId(null);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['live-attendance', sessionId] });
      queryClient.invalidateQueries({ queryKey: ['session-attendance', sessionId] });
      toast.success(`Student marked as ${variables.status}`);
      setSearchQuery('');
    },
    onError: () => {
      toast.error('Failed to mark attendance');
    },
  });

  const filteredStudents = enrolledStudents?.filter(
    (enrollment) =>
      enrollment.student != null &&
      enrollment.status === 'active' &&
      (searchQuery === '' ||
        enrollment.student.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        enrollment.student.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        enrollment.student.email.toLowerCase().includes(searchQuery.toLowerCase()))
  ) || [];

  const handleQuickMark = (studentId: string, status: 'Present' | 'Late') => {
    markMutation.mutate({ studentId, status });
  };

  return (
    <div className="space-y-4">
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
        <p className="text-sm text-yellow-800 dark:text-yellow-200">
          <span className="font-semibold">Manual Add:</span> Click Present or Late to mark attendance
        </p>
      </div>

      <div className="space-y-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input pl-10"
            placeholder="Search students by name or email..."
          />
        </div>

        <div className="border border-gray-200 dark:border-gray-700 rounded-lg max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-gray-700" />
            </div>
          ) : filteredStudents.length > 0 ? (
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredStudents.map((enrollment) => (
                <div
                  key={enrollment._id}
                  className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="w-8 h-8 bg-gray-900 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-xs">
                      {enrollment.student.firstName.charAt(0)}
                      {enrollment.student.lastName?.charAt(0) || ''}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 dark:text-white truncate">
                      {enrollment.student.firstName} {enrollment.student.lastName}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                      {enrollment.student.email}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleQuickMark(enrollment.student._id, 'Present')}
                      disabled={pendingStudentId === enrollment.student._id}
                      className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg flex items-center gap-1 transition-colors disabled:opacity-50"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      Present
                    </button>
                    <button
                      onClick={() => handleQuickMark(enrollment.student._id, 'Late')}
                      disabled={pendingStudentId === enrollment.student._id}
                      className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-medium rounded-lg flex items-center gap-1 transition-colors disabled:opacity-50"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      Late
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">
                {searchQuery ? 'No students found matching your search' : 'No active students enrolled'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
