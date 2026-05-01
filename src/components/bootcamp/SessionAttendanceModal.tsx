import { useQuery } from "@tanstack/react-query";
import { attendanceService } from "@/api/services/attendance.service";
import { Session } from "@/types";
import { X, Loader2, CheckCircle, XCircle, Clock } from "lucide-react";

interface SessionAttendanceModalProps {
  bootcampId: string;
  session: Session;
  onClose: () => void;
}

export const SessionAttendanceModal = ({
  session,
  onClose,
}: SessionAttendanceModalProps) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["session-attendance", session._id],
    queryFn: () => attendanceService.getSessionAttendance(session._id),
  });

  // Drop any rows whose populated student has been deleted (populate -> null)
  const records = (data?.attendance || []).filter(
    (a: any) => a && a.student != null,
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Present":
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case "Absent":
        return <XCircle className="w-5 h-5 text-red-600" />;
      case "Excused":
        return <Clock className="w-5 h-5 text-yellow-600" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "px-2.5 py-1 rounded-full text-xs font-bold uppercase";
    switch (status) {
      case "Present":
        return `${baseClasses} bg-green-100 text-green-700`;
      case "Absent":
        return `${baseClasses} bg-red-100 text-red-700`;
      case "Excused":
        return `${baseClasses} bg-yellow-100 text-yellow-700`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-700`;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Session Attendance
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {session.title}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-gray-700" />
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800 font-medium">
                Failed to load attendance. Please try again.
              </p>
            </div>
          ) : records.length > 0 ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Present
                    </h3>
                  </div>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">
                    {records.filter((a: any) => a.status === "Present").length}
                  </p>
                </div>

                <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border border-red-200 dark:border-red-800">
                  <div className="flex items-center gap-2 mb-2">
                    <XCircle className="w-5 h-5 text-red-600" />
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Absent
                    </h3>
                  </div>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">
                    {records.filter((a: any) => a.status === "Absent").length}
                  </p>
                </div>

                <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4 border border-yellow-200 dark:border-yellow-800">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-5 h-5 text-yellow-600" />
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Excused
                    </h3>
                  </div>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">
                    {records.filter((a: any) => a.status === "Excused").length}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Student Attendance ({records.length})
                </h3>
                <div className="space-y-2">
                  {records.map((record: any) => (
                    <div
                      key={record._id}
                      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-bold text-sm">
                            {record.student.firstName?.charAt(0) || "?"}
                            {record.student.lastName?.charAt(0) || ""}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {record.student.firstName} {record.student.lastName}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {record.student.email}
                          </p>
                          {record.markedAt && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Marked at:{" "}
                              {new Date(record.markedAt).toLocaleTimeString(
                                [],
                                { hour: "2-digit", minute: "2-digit" },
                              )}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(record.status)}
                        <span className={getStatusBadge(record.status)}>
                          {record.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600 dark:text-gray-400">
                No attendance data available
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 p-6">
          <button onClick={onClose} className="btn-secondary w-full">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
