import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  attendanceQRService,
  LiveAttendanceRecord,
} from "@/api/services/attendanceQR.service";
import { attendanceService } from "@/api/services/attendance.service";
import { CheckCircle, AlertCircle, User, X } from "lucide-react";
import toast from "react-hot-toast";

interface LiveAttendanceFeedProps {
  sessionId: string;
}

export const LiveAttendanceFeed = ({ sessionId }: LiveAttendanceFeedProps) => {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["live-attendance", sessionId],
    queryFn: () => attendanceQRService.getLiveAttendance(sessionId),
    refetchInterval: 5000,
  });

  const removeMutation = useMutation({
    mutationFn: (studentId: string) =>
      attendanceService.removeAttendance(sessionId, studentId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["live-attendance", sessionId],
      });
      toast.success("Attendance removed");
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "Failed to remove attendance",
      );
    },
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Present":
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "Excused":
        return <AlertCircle className="w-4 h-4 text-blue-600" />;
      case "Absent":
        return <X className="w-4 h-4 text-red-600" />;
      default:
        return <User className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
    switch (status) {
      case "Present":
        return `${baseClasses} bg-green-100 text-green-700`;
      case "Excused":
        return `${baseClasses} bg-blue-100 text-blue-700`;
      case "Absent":
        return `${baseClasses} bg-red-100 text-red-700`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-500`;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="w-6 h-6 border-4 border-gray-300 border-t-gray-700 rounded-full animate-spin" />
      </div>
    );
  }

  const markedStudents =
    data?.attendance.filter((a) => a.status !== "Not Marked") || [];
  const notMarkedStudents =
    data?.attendance.filter((a) => a.status === "Not Marked") || [];

  const handleRemove = (studentId: string, studentName: string) => {
    if (window.confirm(`Remove attendance for ${studentName}?`)) {
      removeMutation.mutate(studentId);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 flex flex-col min-h-0">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
          Marked Attendance ({markedStudents.length})
        </h4>
        <div className="space-y-2 overflow-y-auto flex-1">
          {markedStudents.map((record: LiveAttendanceRecord) => (
            <div
              key={record.student._id}
              className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-8 h-8 bg-gray-900 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-semibold text-xs">
                    {record.student.firstName.charAt(0)}
                    {record.student.lastName?.charAt(0) || ""}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {record.student.firstName} {record.student.lastName}
                  </p>
                  {record.markedAt && (
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(record.markedAt).toLocaleTimeString()}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {getStatusIcon(record.status)}
                <span className={getStatusBadge(record.status)}>
                  {record.status}
                </span>
                <button
                  onClick={() =>
                    handleRemove(
                      record.student._id,
                      `${record.student.firstName} ${record.student.lastName}`,
                    )
                  }
                  disabled={removeMutation.isPending}
                  className="ml-1 p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors disabled:opacity-50"
                  title="Remove attendance"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {markedStudents.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">No students marked yet</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col min-h-0 mt-4">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
          Not Marked ({notMarkedStudents.length})
        </h4>
        <div className="space-y-2 overflow-y-auto flex-1">
          {notMarkedStudents.map((record: LiveAttendanceRecord) => (
            <div
              key={record.student._id}
              className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg opacity-60"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-semibold text-xs">
                    {record.student.firstName.charAt(0)}
                    {record.student.lastName?.charAt(0) || ""}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {record.student.firstName} {record.student.lastName}
                  </p>
                  {record.hasApprovedPermission && (
                    <p className="text-xs text-blue-600 dark:text-blue-400">
                      Has approved permission
                    </p>
                  )}
                </div>
              </div>
              <span className={getStatusBadge("Not Marked")}>Not Marked</span>
            </div>
          ))}
          {notMarkedStudents.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">All students marked!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
