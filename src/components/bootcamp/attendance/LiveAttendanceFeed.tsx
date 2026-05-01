import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  attendanceQRService,
  LiveAttendanceRecord,
} from "@/api/services/attendanceQR.service";
import { attendanceService } from "@/api/services/attendance.service";
import { CheckCircle, AlertCircle, User, X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

interface LiveAttendanceFeedProps {
  sessionId: string;
}

type ConfirmState = {
  studentId: string;
  studentName: string;
} | null;

export const LiveAttendanceFeed = ({ sessionId }: LiveAttendanceFeedProps) => {
  const queryClient = useQueryClient();
  const [confirmRemove, setConfirmRemove] = useState<ConfirmState>(null);
  const [pendingMarkId, setPendingMarkId] = useState<string | null>(null);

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
      setConfirmRemove(null);
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "Failed to remove attendance",
      );
    },
  });

  const markMutation = useMutation({
    mutationFn: ({
      studentId,
      status,
    }: {
      studentId: string;
      status: "Present" | "Excused" | "Absent";
    }) =>
      attendanceService.markIndividual(
        sessionId,
        studentId,
        status,
        "Marked from live feed",
      ),
    onMutate: ({ studentId }) => setPendingMarkId(studentId),
    onSettled: () => setPendingMarkId(null),
    onSuccess: (_d, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["live-attendance", sessionId],
      });
      toast.success(`Marked as ${variables.status}`);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to mark attendance");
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

  // Defensive filter: ignore any rows whose student is null (orphan records)
  const safeAttendance = (data?.attendance || []).filter(
    (a: LiveAttendanceRecord) => a && a.student != null,
  );

  const markedStudents = safeAttendance.filter(
    (a) => a.status !== "Not Marked",
  );
  const notMarkedStudents = safeAttendance.filter(
    (a) => a.status === "Not Marked",
  );

  const askRemove = (studentId: string, studentName: string) =>
    setConfirmRemove({ studentId, studentName });

  return (
    <div className="flex flex-col h-full">
      {/* Marked */}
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
                    {record.student.firstName?.charAt(0) || "?"}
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
                    askRemove(
                      record.student._id,
                      `${record.student.firstName} ${record.student.lastName || ""}`.trim(),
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

      {/* Not Marked */}
      <div className="flex-1 flex flex-col min-h-0 mt-4">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
          Not Marked ({notMarkedStudents.length})
        </h4>
        <div className="space-y-2 overflow-y-auto flex-1">
          {notMarkedStudents.map((record: LiveAttendanceRecord) => {
            const fullName =
              `${record.student.firstName || ""} ${record.student.lastName || ""}`.trim();
            const isPending = pendingMarkId === record.student._id;
            return (
              <div
                key={record.student._id}
                className="flex items-center justify-between gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-semibold text-xs">
                      {record.student.firstName?.charAt(0) || "?"}
                      {record.student.lastName?.charAt(0) || ""}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {fullName || record.student.email || "Unknown"}
                    </p>
                    {record.hasApprovedPermission && (
                      <p className="text-xs text-blue-600 dark:text-blue-400">
                        Has approved permission
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() =>
                      markMutation.mutate({
                        studentId: record.student._id,
                        status: "Present",
                      })
                    }
                    disabled={isPending}
                    className="px-2 py-1 text-xs font-medium rounded-md bg-green-600 hover:bg-green-700 text-white transition-colors disabled:opacity-50 flex items-center gap-1"
                    title="Mark Present"
                  >
                    {isPending ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      "Present"
                    )}
                  </button>
                  <button
                    onClick={() =>
                      markMutation.mutate({
                        studentId: record.student._id,
                        status: "Excused",
                      })
                    }
                    disabled={isPending}
                    className="px-2 py-1 text-xs font-medium rounded-md bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50"
                    title="Mark Excused"
                  >
                    Excused
                  </button>
                  <button
                    onClick={() =>
                      markMutation.mutate({
                        studentId: record.student._id,
                        status: "Absent",
                      })
                    }
                    disabled={isPending}
                    className="px-2 py-1 text-xs font-medium rounded-md bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-50"
                    title="Mark Absent"
                  >
                    Absent
                  </button>
                </div>
              </div>
            );
          })}
          {notMarkedStudents.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">All students marked!</p>
            </div>
          )}
        </div>
      </div>

      {/* Custom remove-confirmation dialog */}
      {confirmRemove && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          onClick={() => !removeMutation.isPending && setConfirmRemove(null)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-sm overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Remove attendance?
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                    This will remove the attendance record for{" "}
                    <span className="font-medium text-gray-900 dark:text-white">
                      {confirmRemove.studentName}
                    </span>
                    . You can mark them again afterward.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 px-5 py-3 bg-gray-50 dark:bg-gray-900/40 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={() => setConfirmRemove(null)}
                disabled={removeMutation.isPending}
                className="px-3 py-1.5 text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => removeMutation.mutate(confirmRemove.studentId)}
                disabled={removeMutation.isPending}
                className="px-3 py-1.5 text-sm font-medium rounded-md bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-50 flex items-center gap-1"
              >
                {removeMutation.isPending && (
                  <Loader2 className="w-3 h-3 animate-spin" />
                )}
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
