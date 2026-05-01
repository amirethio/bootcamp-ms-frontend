import { useAuthStore } from "@/store/authStore";
import { useQuery } from "@tanstack/react-query";
import { bootcampService } from "@/api/services/bootcamp.service";
import reportsService from "@/api/services/reports.service";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Users,
  Calendar,
  TrendingUp,
  Loader2,
  Building2,
} from "lucide-react";

const AdminDashboard = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ["reports", "overview"],
    queryFn: reportsService.getSystemOverview,
  });

  const { data: bootcamps, isLoading: bootcampsLoading } = useQuery({
    queryKey: ["bootcamps"],
    queryFn: bootcampService.getAll,
  });

  const isLoading = overviewLoading || bootcampsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700 dark:text-gray-300" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 mt-2">
          Manage bootcamps, users, and track progress across CSEC ASTU.
        </p>
      </div>
      {/* System Overview Stats */}
      {overview && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Active Bootcamps
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {overview.bootcamps.active}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {overview.bootcamps.total} total
                </p>
              </div>
              <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-gray-700 dark:text-gray-300" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Total Students
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {overview.students.total}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {overview.students.active} active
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
                  {overview.sessions.total}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {overview.sessions.completed} completed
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
                  Divisions
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {overview.divisions}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  All Active
                </p>
              </div>
              <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-gray-700 dark:text-gray-300" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Bootcamps */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Recent Bootcamps
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            bootcamps created in the system. Click on any bootcamp to view
            details.
          </p>
        </div>
        {bootcamps && bootcamps.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Bootcamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Division
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Students
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Sessions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {bootcamps.slice(0, 5).map((bootcamp: any) => (
                  <tr
                    key={bootcamp._id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <td className="px-6 py-4">
                      <div
                        className="flex items-center gap-3 cursor-pointer"
                        onClick={() => navigate(`/bootcamps/${bootcamp._id}`)}
                      >
                        <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-gray-700 dark:text-gray-300 font-semibold text-sm">
                            {bootcamp.name.substring(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
                            {bootcamp.name}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {bootcamp.description?.substring(0, 50)}...
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {bootcamp.division_id ? (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600">
                          {typeof bootcamp.division_id === "object"
                            ? bootcamp.division_id.name
                            : bootcamp.division_id}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400 dark:text-gray-500">
                          No division
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {bootcamp.isActive ? (
                        <span className="badge-active">ACTIVE</span>
                      ) : (
                        <span className="badge-inactive">INACTIVE</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {bootcamp.enrollmentCount || 0}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {bootcamp.sessionCount || 0}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 px-6">
            <BookOpen className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-3" />
            <p className="text-gray-600 dark:text-gray-400">
              No bootcamps available yet.
            </p>
            <Link to="/bootcamps" className="btn-primary mt-4 inline-flex">
              Create Bootcamp
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
