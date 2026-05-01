import { Calendar, Users, Clock, Mail, CheckCircle } from "lucide-react";

interface AdminBootcampOverviewProps {
  bootcamp: any;
}

export const AdminBootcampOverview = ({
  bootcamp,
}: AdminBootcampOverviewProps) => {
  const students = bootcamp.students || [];
  const sessions = bootcamp.sessions || [];
  const leadInstructor = bootcamp.leadInstructor;
  const division = bootcamp.division_id;

  const completedSessions = sessions.filter(
    (s: any) => s.status === "Completed",
  ).length;
  const upcomingSessions = sessions.filter(
    (s: any) => s.status === "Scheduled",
  ).length;

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Students
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {students.length}
              </p>
            </div>
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Total Sessions
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {sessions.length}
              </p>
            </div>
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Completed Sessions
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {completedSessions}
              </p>
            </div>
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Upcoming Sessions
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {upcomingSessions}
              </p>
            </div>
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            </div>
          </div>
        </div>
      </div>

      {/* Bootcamp Information */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Bootcamp Information
          </h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                Division
              </p>
              <p className="font-medium text-gray-900 dark:text-white">
                {division?.name || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                Status
              </p>
              {bootcamp.isActive ? (
                <span className="badge-active">ACTIVE</span>
              ) : (
                <span className="badge-inactive">INACTIVE</span>
              )}
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                Start Date
              </p>
              <p className="font-medium text-gray-900 dark:text-white">
                {bootcamp.startDate
                  ? new Date(bootcamp.startDate).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                End Date
              </p>
              <p className="font-medium text-gray-900 dark:text-white">
                {bootcamp.endDate
                  ? new Date(bootcamp.endDate).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
              Description
            </p>
            <p className="text-gray-900 dark:text-white">
              {bootcamp.description || "No description provided"}
            </p>
          </div>
        </div>
      </div>

      {/* Lead Instructor */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Lead Instructor
          </h2>
        </div>
        <div className="p-6">
          {leadInstructor ? (
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                <span className="text-gray-700 dark:text-gray-300 font-bold text-lg">
                  {leadInstructor.firstName?.charAt(0)}
                  {leadInstructor.lastName?.charAt(0)}
                </span>
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">
                  {leadInstructor.firstName} {leadInstructor.lastName}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
                  <Mail className="w-4 h-4" />
                  {leadInstructor.email}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500 dark:text-gray-400">
              <p>No lead instructor assigned</p>
              <p className="text-sm mt-2">
                Use the bootcamp list to assign a lead instructor
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Enrolled Students */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Enrolled Students ({students.length})
          </h2>
        </div>
        {students.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Email
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {students.map((student: any) => (
                  <tr
                    key={student._id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                          <span className="text-gray-700 dark:text-gray-300 font-bold text-xs">
                            {student.firstName?.charAt(0)}
                            {student.lastName?.charAt(0)}
                          </span>
                        </div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {student.firstName} {student.lastName}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-700 dark:text-gray-300">
                        {student.email}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <Users className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-3" />
            <p>No students enrolled yet</p>
          </div>
        )}
      </div>

      {/* Sessions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Sessions ({sessions.length})
          </h2>
        </div>
        {sessions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Start Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    End Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {sessions.map((session: any) => (
                  <tr
                    key={session._id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {session.title}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-700 dark:text-gray-300">
                        {session.startTime
                          ? new Date(session.startTime).toLocaleString()
                          : "N/A"}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-700 dark:text-gray-300">
                        {session.endTime
                          ? new Date(session.endTime).toLocaleString()
                          : "N/A"}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      {session.status === "Completed" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-800 dark:bg-gray-700 text-white border border-gray-900 dark:border-gray-600">
                          <CheckCircle className="w-3 h-3" />
                          Completed
                        </span>
                      ) : session.status === "Scheduled" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600">
                          <Clock className="w-3 h-3" />
                          Scheduled
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 border border-gray-300 dark:border-gray-600">
                          {session.status || "Unknown"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <Calendar className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-3" />
            <p>No sessions scheduled yet</p>
          </div>
        )}
      </div>
    </div>
  );
};
