import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import divisionService, {
  Division,
  CreateDivisionDto,
} from "@/api/services/division.service";
import {
  Plus,
  Trash2,
  Loader2,
  X,
  BarChart3,
  BookOpen,
  Users,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";

const DivisionManagement = () => {
  const [showModal, setShowModal] = useState(false);
  const [editingDivision, setEditingDivision] = useState<Division | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [selectedDivision, setSelectedDivision] = useState<Division | null>(
    null,
  );
  const [showDeactivated, setShowDeactivated] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: divisions, isLoading } = useQuery({
    queryKey: ["divisions"],
    queryFn: divisionService.getAll,
  });

  // Filter active and deactivated divisions
  const activeDivisions = divisions?.filter((div) => !div.isDeleted) || [];
  const deactivatedDivisions = divisions?.filter((div) => div.isDeleted) || [];

  // Calculate overall statistics
  const totalDivisions = activeDivisions.length;
  const totalBootcamps =
    activeDivisions.reduce((acc, div) => acc + (div.bootcampCount || 0), 0) ||
    0;
  const activeDivisionsWithBootcamps =
    activeDivisions.filter((div) => (div.bootcampCount || 0) > 0).length || 0;

  const createMutation = useMutation({
    mutationFn: divisionService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["divisions"] });
      setShowModal(false);
      setEditingDivision(null);
      toast.success("Division created successfully");
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || "Failed to create division";
      toast.error(message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateDivisionDto }) =>
      divisionService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["divisions"] });
      setShowModal(false);
      setEditingDivision(null);
      toast.success("Division updated successfully");
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || "Failed to update division";
      toast.error(message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: divisionService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["divisions"] });
      setErrorMessage(null);
      setShowDeactivateModal(false);
      setSelectedDivision(null);
      toast.success("Division deactivated successfully");
    },
    onError: (error: any) => {
      const errorMsg =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to deactivate division";
      setErrorMessage(errorMsg);
      toast.error(errorMsg);
      setShowDeactivateModal(false);
      setSelectedDivision(null);
    },
  });

  const reactivateMutation = useMutation({
    mutationFn: divisionService.reactivate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["divisions"] });
      toast.success("Division reactivated successfully");
    },
    onError: (error: any) => {
      const errorMsg =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to reactivate division";
      toast.error(errorMsg);
    },
  });

  const handleDelete = (division: Division) => {
    setSelectedDivision(division);
    setShowDeactivateModal(true);
  };

  const handleViewBootcamps = (divisionId: string) => {

    navigate(`/divisions/${divisionId}/bootcamps`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700 dark:text-gray-300" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Division Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Organize bootcamps into divisions
          </p>
        </div>
        <button
          onClick={() => {
            setEditingDivision(null);
            setShowModal(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Create Division
        </button>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <svg
                className="w-5 h-5 text-red-600 dark:text-red-400"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-red-800 dark:text-red-300">
                Error
              </h3>
              <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                {errorMessage}
              </p>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="flex-shrink-0 text-red-400 dark:text-red-500 hover:text-red-600 dark:hover:text-red-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Overall Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Total Divisions
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {totalDivisions}
              </p>
            </div>
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Active Divisions
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {activeDivisionsWithBootcamps}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                With bootcamps
              </p>
            </div>
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-gray-700 dark:text-gray-300" />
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
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Across all divisions
              </p>
            </div>
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            </div>
          </div>
        </div>
      </div>

      {/* Divisions Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {showDeactivated ? "Deactivated Divisions" : "Active Divisions"}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {showDeactivated
                  ? `${deactivatedDivisions.length} deactivated division${deactivatedDivisions.length !== 1 ? "s" : ""}`
                  : `${activeDivisions.length} active division${activeDivisions.length !== 1 ? "s" : ""}`}
              </p>
            </div>
            <button
              onClick={() => setShowDeactivated(!showDeactivated)}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
            >
              {showDeactivated ? "Show Active" : "Show Deactivated"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full table-fixed">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <tr>
                <th className="w-2/5 px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Division Name
                </th>
                <th className="w-1/5 px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Bootcamps
                </th>
                <th className="w-1/5 px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  {showDeactivated ? "Deactivated" : "Created"}
                </th>
                <th className="w-1/5 px-6 py-3 text-right text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {(showDeactivated ? deactivatedDivisions : activeDivisions).map(
                (division) => (
                  <tr
                    key={division._id}
                    onClick={() =>
                      !showDeactivated && handleViewBootcamps(division._id)
                    }
                    className={`transition-colors ${
                      !showDeactivated
                        ? "cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
                        : "hover:bg-gray-50 dark:hover:bg-gray-700"
                    }`}
                  >
                    <td className="px-6 py-4 align-middle">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            showDeactivated
                              ? "bg-red-100 dark:bg-red-900/20"
                              : "bg-gray-100 dark:bg-gray-700"
                          }`}
                        >
                          <BookOpen
                            className={`w-5 h-5 ${
                              showDeactivated
                                ? "text-red-600 dark:text-red-400"
                                : "text-gray-700 dark:text-gray-300"
                            }`}
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <p
                            className={`font-bold ${
                              showDeactivated
                                ? "text-gray-500 dark:text-gray-400 line-through"
                                : "text-gray-900 dark:text-white"
                            }`}
                          >
                            {division.name}
                          </p>
                          {!showDeactivated && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewBootcamps(division._id);
                              }}
                              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                              title="View bootcamps"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 align-middle">
                      <span className="inline-flex items-center ml-3 px-4 py-1 text-sm font-medium dark:bg-gray-700 text-gray-900 dark:text-white border dark:border-gray-600">
                        {division.bootcampCount || 0}
                      </span>
                    </td>
                    <td className="px-6 py-4 align-middle">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {new Date(
                          showDeactivated
                            ? division.deletedAt!
                            : division.createdAt,
                        ).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-6 py-4 align-middle">
                      <div className="flex items-center justify-end gap-2">
                        {!showDeactivated ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(division);
                            }}
                            className="px-3 py-1.5 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors flex items-center gap-2"
                          >
                            <Trash2 className="w-4 h-4" />
                            Deactivate
                          </button>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              reactivateMutation.mutate(division._id);
                            }}
                            className="px-3 py-1.5 text-sm font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                            disabled={reactivateMutation.isPending}
                          >
                            {reactivateMutation.isPending ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              "Reactivate"
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>

        {((showDeactivated && deactivatedDivisions.length === 0) ||
          (!showDeactivated && activeDivisions.length === 0)) && (
          <div className="text-center py-16 px-6">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-8 h-8 text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No divisions found
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Create your first division to organize bootcamps
            </p>
            <button
              onClick={() => {
                setEditingDivision(null);
                setShowModal(true);
              }}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Division
            </button>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <DivisionModal
          division={editingDivision}
          onClose={() => {
            setShowModal(false);
            setEditingDivision(null);
          }}
          onSubmit={(data) => {
            if (editingDivision) {
              updateMutation.mutate({ id: editingDivision._id, data });
            } else {
              createMutation.mutate(data);
            }
          }}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      )}

      {/* Deactivate Modal */}
      {showDeactivateModal && selectedDivision && (
        <DeactivateDivisionModal
          division={selectedDivision}
          onClose={() => {
            setShowDeactivateModal(false);
            setSelectedDivision(null);
          }}
          onConfirm={() => deleteMutation.mutate(selectedDivision._id)}
          isLoading={deleteMutation.isPending}
        />
      )}
    </div>
  );
};

interface DivisionModalProps {
  division: Division | null;
  onClose: () => void;
  onSubmit: (data: CreateDivisionDto) => void;
  isLoading: boolean;
}

const DivisionModal = ({
  division,
  onClose,
  onSubmit,
  isLoading,
}: DivisionModalProps) => {
  const [formData, setFormData] = useState<CreateDivisionDto>({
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
            {division ? "Edit Division" : "Create Division"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:text-gray-400 dark:text-gray-500"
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
              ) : division ? (
                "Update"
              ) : (
                "Create"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface DeactivateDivisionModalProps {
  division: Division;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
}

const DeactivateDivisionModal = ({
  division,
  onClose,
  onConfirm,
  isLoading,
}: DeactivateDivisionModalProps) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Deactivate Division
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <p className="text-sm text-red-800 dark:text-red-300">
              <strong>Warning:</strong> This will deactivate "{division.name}".
              The division will be hidden from the system, but all data will be
              preserved.
            </p>
          </div>

          <p className="text-sm text-gray-600 dark:text-gray-400">
            Are you sure you want to deactivate this division? You can
            reactivate it later if needed.
          </p>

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
              onClick={onConfirm}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : (
                "Deactivate"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DivisionManagement;
