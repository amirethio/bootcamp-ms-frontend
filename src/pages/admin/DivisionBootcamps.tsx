import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { bootcampService } from "@/api/services/bootcamp.service";
import divisionService from "@/api/services/division.service";
import { ArrowLeft, Edit2, Loader2, TrendingUp, X } from "lucide-react";

const DivisionBootcamps = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showEditModal, setShowEditModal] = useState(false);


  const {
    data: division,
    isLoading: divisionLoading,
    error: divisionError,
  } = useQuery({
    queryKey: ["division", id],
    queryFn: () => divisionService.getById(id!),
    enabled: !!id,
    retry: 1,
  });

  const {
    data: allBootcamps,
    isLoading: bootcampsLoading,
    error: bootcampsError,
  } = useQuery({
    queryKey: ["bootcamps"],
    queryFn: bootcampService.getAll,
    retry: 1,
  });
  // const { data: stats } = useQuery({
  //   queryKey: ["division-stats", id],
  //   queryFn: () => divisionService.getStatistics(id!),
  //   enabled: !!id,
  //   retry: 1,
  // });
  const updateMutation = useMutation({
    mutationFn: (data: any) => divisionService.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["division", id] });
      setShowEditModal(false);
    },
  });

  // Filter bootcamps by division (backend returns division_id field)
  const bootcamps = allBootcamps?.filter((b) => {
    const divisionField = (b as any).division_id;
    if (!divisionField) return false;

    if (typeof divisionField === "string") {
      return divisionField === division?._id;
    } else if (typeof divisionField === "object" && divisionField !== null) {
      return divisionField._id === division?._id;
    }
    return false;
  });

  if (divisionLoading || bootcampsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700 dark:text-gray-300" />
      </div>
    );
  }

  if (divisionError) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 dark:text-red-400 font-semibold mb-2">
          Failed to load division
        </p>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          {(divisionError as any)?.response?.data?.message ||
            (divisionError as any)?.message ||
            "An error occurred"}
        </p>
        <Link to="/divisions" className="btn-primary inline-flex">
          Back to Divisions
        </Link>
      </div>
    );
  }

  if (bootcampsError) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 dark:text-red-400 font-semibold mb-2">
          Failed to load bootcamps
        </p>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          {(bootcampsError as any)?.response?.data?.message ||
            (bootcampsError as any)?.message ||
            "An error occurred"}
        </p>
        <Link to="/divisions" className="btn-primary inline-flex">
          Back to Divisions
        </Link>
      </div>
    );
  }

  if (!division) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 dark:text-gray-400">Division not found</p>
        <Link to="/divisions" className="btn-primary mt-4 inline-flex">
          Back to Divisions
        </Link>
      </div>
    );
  }

  const totalStudents =
    bootcamps?.reduce((acc, b) => acc + ((b as any).enrollmentCount || 0), 0) ||
    0;
  const activeBootcamps = bootcamps?.filter((b) => b.isActive).length || 0;
  const totalBootcamps = bootcamps?.length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/divisions"
          className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {division.name}
          </h1>
          {division.description && (
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {division.description}
            </p>
          )}
        </div>
        <button
          onClick={() => setShowEditModal(true)}
          className="btn-secondary flex items-center gap-2"
        >
          <Edit2 className="w-4 h-4" />
          Edit Division
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Total Students
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {totalStudents.toLocaleString()}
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
                Active Bootcamps
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {activeBootcamps}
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
                Total Bootcamps
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {totalBootcamps}
              </p>
            </div>
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Bootcamps
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Program Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Students
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Progress
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {bootcamps?.map((bootcamp) => (
                <tr
                  key={bootcamp._id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <td className="px-6 py-4">
                    <div
                      className="flex items-center gap-3 cursor-pointer"
                      onClick={() => navigate(`/bootcamps/${bootcamp._id}`)}
                    >
                      <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-gray-700 dark:text-gray-300 font-semibold text-sm">
                          {bootcamp.name.substring(0, 2).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
                          {bootcamp.name}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Sessions: {(bootcamp as any).sessionCount || 0} •
                          Cohort 2024
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {bootcamp.isActive ? (
                      <span className="badge-active">ACTIVE</span>
                    ) : (
                      <span className="badge-inactive">INACTIVE</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">
                        {(bootcamp as any).enrollmentCount || 0}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        ENROLLED
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {(bootcamp as any).sessionCount > 0 ? (
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          {(bootcamp as any).sessionCount} sessions
                        </span>
                      ) : (
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          No sessions
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => navigate(`/bootcamps/${bootcamp._id}`)}
                      className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
                    >
                      Manage Bootcamp
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {(!bootcamps || bootcamps.length === 0) && (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <p className="font-medium">No bootcamps in this division yet</p>
            <p className="text-sm mt-2">
              Bootcamps can be created from the main Bootcamps page
            </p>
          </div>
        )}
      </div>

      {showEditModal && (
        <EditDivisionModal
          division={division}
          onClose={() => setShowEditModal(false)}
          onSubmit={(data) => updateMutation.mutate(data)}
          isLoading={updateMutation.isPending}
        />
      )}
    </div>
  );
};

interface EditDivisionModalProps {
  division: any;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isLoading: boolean;
}

const EditDivisionModal = ({
  division,
  onClose,
  onSubmit,
  isLoading,
}: EditDivisionModalProps) => {
  const [formData, setFormData] = useState({
    name: division?.name || "",
    description: division?.description || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Edit Division
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="label">Division Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="input"
              placeholder="e.g., Data Science"
              required
            />
          </div>

          <div>
            <label className="label">Description (Optional)</label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="input min-h-[100px]"
              placeholder="Describe this division..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : (
                "Update"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DivisionBootcamps;
