import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  attendanceService,
  AttendanceSheet,
} from "@/api/services/attendance.service";
import { Check, X, AlertCircle, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

interface AttendanceComponentProps {
  sessionId: string;
  canManage: boolean;
}

export const AttendanceComponent = ({
  sessionId,
  canManage,
}: AttendanceComponentProps) => {
  const [selectedStatus, setSelectedStatus] = useState<Record<string, string>>(
    {},
  );
  const queryClient = useQueryClient();

  const { data: attendanceData, isLoading } = useQuery({
    queryKey: ["attendance", sessionId],
    queryFn: () => attendanceService.getSessionAttendance(sessionId),
  });

  const attendance = attendanceData?.attendance || [];

  const bulkMarkMutation = useMutation({
    mutationFn: (
      records: Array<{
        studentId: string;
        status: "Present" | "Absent" | "Excused";
      }>,
    ) => attendanceService.bulkMark(sessionId, records),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance", sessionId] });
      setSelectedStatus({});
      toast.success("Attendance saved");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to save attendance");
    },
  });

  const handleStatusChange = (studentId: string, status: string) => {
    setSelectedStatus((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleBulkSave = () => {
    const records = Object.entries(selectedStatus).map(
      ([studentId, status]) => ({
        studentId,
        status: status as "Present" | "Absent" | "Excused",
      }),
    );
    if (records.length > 0) {
      bulkMarkMutation.mutate(records);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Present":
        return <Check className="w-4 h-4 text-green-600" />;
      case "Absent":
        return <X className="w-4 h-4 text-red-600" />;
      case "Excused":
        return <AlertCircle className="w-4 h-4 text-blue-600" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
    switch (status) {
      case "Present":
        return `${baseClasses} bg-green-100 text-green-700`;
      case "Absent":
        return `${baseClasses} bg-red-100 text-red-700`;
      case "Excused":
        return `${baseClasses} bg-blue-100 text-blue-700`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-700`;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {canManage && Object.keys(selectedStatus).length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <p className="text-sm text-blue-700">
            <span className="font-semibold">
              {Object.keys(selectedStatus).length}
            </span>{" "}
            student(s) selected
          </p>
          <button
            onClick={handleBulkSave}
            disabled={bulkMarkMutation.isPending}
            className="btn-primary flex items-center gap-2"
          >
            {bulkMarkMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Save Attendance"
            )}
          </button>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                {canManage && (
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Mark As
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200">
              {attendance?.map((record: AttendanceSheet) => (
                <tr key={record._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-900 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          {record.student.firstName.charAt(0)}
                          {record.student.lastName?.charAt(0) || ""}
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">
                          {record.student.firstName}{" "}
                          {record.student.lastName || ""}
                        </p>
                        <p className="text-sm text-gray-500">
                          {record.student.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(record.status)}
                      <span className={getStatusBadge(record.status)}>
                        {record.status}
                      </span>
                    </div>
                  </td>
                  {canManage && (
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {(["Present", "Absent", "Excused"] as const).map(
                          (status) => (
                            <button
                              key={status}
                              onClick={() =>
                                handleStatusChange(record.student._id, status)
                              }
                              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                                selectedStatus[record.student._id] === status
                                  ? "bg-gray-800 text-white"
                                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                              }`}
                            >
                              {status}
                            </button>
                          ),
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {(!attendance || attendance.length === 0) && (
          <div className="text-center py-12 text-gray-500">
            No attendance records yet
          </div>
        )}
      </div>
    </div>
  );
};
