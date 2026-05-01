import { Link, useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { bootcampService } from "@/api/services/bootcamp.service";
import divisionService from "@/api/services/division.service";
import { userService } from "@/api/services/user.service";
import { AdminBootcampOverview } from "@/components/bootcamp/AdminBootcampOverview";
import {
  ArrowLeft,
  Loader2,
  Shield,
  Edit2,
  UserPlus,
  X,
  Search,
  Power,
} from "lucide-react";
import { useState } from "react";

const AdminBootcampDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAssignLeadModal, setShowAssignLeadModal] = useState(false);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);

  const { data: bootcamp, isLoading } = useQuery({
    queryKey: ["bootcamp", id],
    queryFn: () => bootcampService.getById(id!),
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => bootcampService.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bootcamp", id] });
      setShowEditModal(false);
    },
  });

  const assignLeadMutation = useMutation({
    mutationFn: (instructorId: string) =>
      bootcampService.assignLead(id!, instructorId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bootcamp", id] });
      setShowAssignLeadModal(false);
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: () => bootcampService.deactivate(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bootcamps"] });
      navigate("/bootcamps");
    },
  });
  // const reactivateMutation = useMutation({
  //   mutationFn: (id: string) => bootcampService.reactivate(id),
  //   onSuccess: () => {
  //     queryClient.invalidateQueries({ queryKey: ["bootcamps"] });
  //   },
  //   onError: (err: any) => {
  //     const msg =
  //       err?.response?.data?.message ||
  //       err?.message ||
  //       "Failed to reactivate bootcamp";
  //     alert(msg);
  //   },
  // });
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700 dark:text-gray-300" />
      </div>
    );
  }

  if (!bootcamp) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 dark:text-gray-400">Bootcamp not found</p>
        <Link to="/bootcamps" className="btn-primary mt-4 inline-flex">
          Back to Bootcamps
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/bootcamps"
          className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {bootcamp.name}
            </h1>
            {bootcamp.isActive ? (
              <span className="badge-active">ACTIVE</span>
            ) : (
              <span className="badge-inactive">INACTIVE</span>
            )}
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-600">
              <Shield className="w-4 h-4" />
              Admin View
            </span>
          </div>
          {bootcamp.description && (
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {bootcamp.description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowEditModal(true)}
            className="btn-secondary flex items-center gap-2"
          >
            <Edit2 className="w-4 h-4" />
            Edit Bootcamp
          </button>
          <button
            onClick={() => setShowAssignLeadModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            {bootcamp.leadInstructor ? "Change Lead" : "Assign Lead"}
          </button>
          {bootcamp.isActive && (
            <button
              onClick={() => setShowDeactivateModal(true)}
              className="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors flex items-center gap-2"
            >
              <Power className="w-4 h-4" />
              Deactivate
            </button>
          )}
        </div>
      </div>

      <AdminBootcampOverview bootcamp={bootcamp} />

      {showEditModal && (
        <EditBootcampModal
          bootcamp={bootcamp}
          onClose={() => setShowEditModal(false)}
          onSubmit={(data) => updateMutation.mutate(data)}
          isLoading={updateMutation.isPending}
        />
      )}

      {showAssignLeadModal && (
        <AssignLeadModal
          bootcampId={id!}
          currentLeadId={
            typeof bootcamp.leadInstructor === "object"
              ? bootcamp.leadInstructor?._id
              : bootcamp.leadInstructor
          }
          onClose={() => setShowAssignLeadModal(false)}
          onSubmit={(instructorId) => assignLeadMutation.mutate(instructorId)}
          isLoading={assignLeadMutation.isPending}
        />
      )}

      {showDeactivateModal && (
        <DeactivateModal
          bootcamp={bootcamp}
          onClose={() => setShowDeactivateModal(false)}
          onConfirm={() => deactivateMutation.mutate()}
          isLoading={deactivateMutation.isPending}
        />
      )}
    </div>
  );
};

interface EditBootcampModalProps {
  bootcamp: any;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isLoading: boolean;
}

const EditBootcampModal = ({
  bootcamp,
  onClose,
  onSubmit,
  isLoading,
}: EditBootcampModalProps) => {
  const [formData, setFormData] = useState({
    name: bootcamp?.name || "",
    description: bootcamp?.description || "",
    division_id: bootcamp?.division_id?._id || bootcamp?.division_id || "",
    startDate: bootcamp?.startDate
      ? new Date(bootcamp.startDate).toISOString().split("T")[0]
      : "",
    endDate: bootcamp?.endDate
      ? new Date(bootcamp.endDate).toISOString().split("T")[0]
      : "",
    isActive: bootcamp?.isActive ?? true,
  });

  const { data: divisions } = useQuery({
    queryKey: ["divisions"],
    queryFn: divisionService.getAll,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const submitData: any = {
      name: formData.name,
      description: formData.description,
      division_id: formData.division_id,
      startDate: formData.startDate,
      isActive: formData.isActive,
    };

    if (formData.endDate) {
      submitData.endDate = formData.endDate;
    }

    onSubmit(submitData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Edit Bootcamp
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
            <label className="label">Bootcamp Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="input"
              placeholder="e.g., Web Development Bootcamp"
              required
            />
          </div>

          <div>
            <label className="label">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="input min-h-[100px]"
              placeholder="Describe the bootcamp objectives and content"
              required
            />
          </div>

          <div>
            <label className="label">Division</label>
            <select
              value={formData.division_id}
              onChange={(e) =>
                setFormData({ ...formData, division_id: e.target.value })
              }
              className="input"
              required
            >
              <option value="">Select a division</option>
              {divisions?.map((division) => (
                <option key={division._id} value={division._id}>
                  {division.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Start Date</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) =>
                  setFormData({ ...formData, startDate: e.target.value })
                }
                className="input"
                required
              />
            </div>
            <div>
              <label className="label">End Date (Optional)</label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) =>
                  setFormData({ ...formData, endDate: e.target.value })
                }
                className="input"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) =>
                setFormData({ ...formData, isActive: e.target.checked })
              }
              className="w-4 h-4 rounded border-gray-300 text-gray-700 focus:ring-gray-500"
            />
            <label
              htmlFor="isActive"
              className="text-sm text-gray-700 dark:text-gray-300"
            >
              Active bootcamp
            </label>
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

interface AssignLeadModalProps {
  bootcampId: string;
  currentLeadId?: string;
  onClose: () => void;
  onSubmit: (instructorId: string) => void;
  isLoading: boolean;
}

const AssignLeadModal = ({
  currentLeadId,
  onClose,
  onSubmit,
  isLoading,
}: AssignLeadModalProps) => {
  const [instructorId, setInstructorId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInstructor, setSelectedInstructor] = useState<any>(null);

  const { data: searchResults, isLoading: isSearching } = useQuery({
    queryKey: ["users", "lead-instructors", searchQuery],
    queryFn: () => userService.listUsers(),
    enabled: searchQuery.length > 0,
  });

  const filteredUsers =
    searchResults?.data.filter(
      (user) =>
        user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.username.toLowerCase().includes(searchQuery.toLowerCase()),
    ) || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const idToSubmit = selectedInstructor?._id || instructorId.trim();
    if (idToSubmit) {
      onSubmit(idToSubmit);
    }
  };

  const handleSelectInstructor = (user: any) => {
    setSelectedInstructor(user);
    setInstructorId(user._id);
    setSearchQuery("");
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {currentLeadId
                ? "Change Lead Instructor"
                : "Assign Lead Instructor"}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {currentLeadId
                ? "Select a new lead instructor"
                : "Select a lead instructor for this bootcamp"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {selectedInstructor ? (
            <div className="bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-800 dark:bg-gray-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">
                      {selectedInstructor.firstName.charAt(0)}
                      {selectedInstructor.lastName?.charAt(0) || ""}
                    </span>
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white">
                      {selectedInstructor.firstName}{" "}
                      {selectedInstructor.lastName}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {selectedInstructor.email}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {selectedInstructor.role}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedInstructor(null);
                    setInstructorId("");
                  }}
                  className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : (
            <>
              <div>
                <label className="label">Search Instructor</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input pl-10"
                    placeholder="Search by name, email, or username"
                  />
                </div>
              </div>

              {searchQuery && (
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg max-h-60 overflow-y-auto bg-white dark:bg-gray-800">
                  {isSearching ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-gray-700 dark:text-gray-300" />
                    </div>
                  ) : filteredUsers.length > 0 ? (
                    <div className="divide-y divide-gray-200 dark:divide-gray-700">
                      {filteredUsers.map((user) => (
                        <button
                          key={user._id}
                          type="button"
                          onClick={() => handleSelectInstructor(user)}
                          className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
                        >
                          <div className="w-10 h-10 bg-gray-800 dark:bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-sm">
                              {user.firstName.charAt(0)}
                              {user.lastName?.charAt(0) || ""}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-gray-900 dark:text-white truncate">
                              {user.firstName} {user.lastName}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                              {user.email}
                            </p>
                            <p className="text-xs text-gray-400 dark:text-gray-500">
                              {user.role}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      <p className="text-sm">No users found</p>
                    </div>
                  )}
                </div>
              )}

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                    Or enter ID manually
                  </span>
                </div>
              </div>

              <div>
                <label className="label">Instructor User ID</label>
                <input
                  type="text"
                  value={instructorId}
                  onChange={(e) => setInstructorId(e.target.value)}
                  className="input"
                  placeholder="Enter instructor user ID"
                />
              </div>
            </>
          )}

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
              disabled={
                isLoading || (!selectedInstructor && !instructorId.trim())
              }
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : currentLeadId ? (
                "Change"
              ) : (
                "Assign"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface DeactivateModalProps {
  bootcamp: any;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
}

const DeactivateModal = ({
  bootcamp,
  onClose,
  onConfirm,
  isLoading,
}: DeactivateModalProps) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Deactivate Bootcamp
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
              <strong>Warning:</strong> This will deactivate "{bootcamp.name}".
              The bootcamp will no longer be visible to students and
              instructors, but all data will be preserved.
            </p>
          </div>

          <p className="text-sm text-gray-600 dark:text-gray-400">
            Are you sure you want to deactivate this bootcamp? You can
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

export default AdminBootcampDetail;
