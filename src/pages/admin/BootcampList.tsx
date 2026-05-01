import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { bootcampService } from "@/api/services/bootcamp.service";
import divisionService from "@/api/services/division.service";
import { userService } from "@/api/services/user.service";
import { Bootcamp } from "@/types";
import { Plus, Loader2, X, TrendingUp, Filter, Search } from "lucide-react";

const BootcampList = () => {
  const [showModal, setShowModal] = useState(false);
  const [showAssignLeadModal, setShowAssignLeadModal] = useState(false);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [editingBootcamp, setEditingBootcamp] = useState<Bootcamp | null>(null);
  const [selectedBootcamp, setSelectedBootcamp] = useState<Bootcamp | null>(
    null,
  );
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: bootcamps, isLoading } = useQuery({
    queryKey: ["bootcamps"],
    queryFn: bootcampService.getAll,
  });

  const createMutation = useMutation({
    mutationFn: bootcampService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bootcamps"] });
      setShowModal(false);
      setEditingBootcamp(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Bootcamp> }) =>
      bootcampService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bootcamps"] });
      setShowModal(false);
      setEditingBootcamp(null);
    },
  });

  const assignLeadMutation = useMutation({
    mutationFn: ({ id, instructorId }: { id: string; instructorId: string }) =>
      bootcampService.assignLead(id, instructorId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bootcamps"] });
      setShowAssignLeadModal(false);
      setSelectedBootcamp(null);
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: string) => bootcampService.deactivate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bootcamps"] });
      setShowDeactivateModal(false);
      setSelectedBootcamp(null);
    },
    onError: (err: any) => {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to deactivate bootcamp";
      alert(msg);
    },
  });

  const reactivateMutation = useMutation({
    mutationFn: (id: string) => bootcampService.reactivate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bootcamps"] });
    },
    onError: (err: any) => {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to reactivate bootcamp";
      alert(msg);
    },
  });

  const handleDeactivate = (bootcamp: Bootcamp) => {
    setSelectedBootcamp(bootcamp);
    setShowDeactivateModal(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700 dark:text-gray-300" />
      </div>
    );
  }

  const totalStudents =
    bootcamps?.reduce((acc, b) => acc + ((b as any).enrollmentCount || 0), 0) ||
    0;
  const activeBootcamps = bootcamps?.filter((b) => b.isActive).length || 0;
  const totalBootcamps = bootcamps?.length || 0;
  const activeList = bootcamps?.filter((b) => b.isActive) || [];
  const inactiveList = bootcamps?.filter((b) => !b.isActive) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Bootcamps
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Manage all bootcamps across divisions
        </p>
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

      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Toolbar */}
        <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-3 mb-4">
            <button
              className="btn-primary flex items-center gap-2"
              onClick={() => {
                setEditingBootcamp(null);
                setShowModal(true);
              }}
            >
              <Plus className="w-4 h-4" />
              Add Bootcamp
            </button>
            {/* <button className="btn-secondary flex items-center gap-2">
        <Filter className="w-4 h-4" />
        Filter
      </button> */}
          </div>
        </div>

        {/* Active section */}
        <div className="px-6 py-4 bg-gray-50/50 dark:bg-gray-900/30 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3">
          <span className="badge-active">ACTIVE</span>
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Active Bootcamps
          </h2>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
            {activeList.length}
          </span>
        </div>

        <div className="overflow-x-auto ">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Program Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Division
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
              {activeList.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400"
                  >
                    No active bootcamps.
                  </td>
                </tr>
              ) : (
                activeList.map((bootcamp) => (
                  <tr
                    key={bootcamp._id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <td className="px-6 py-5">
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
                    <td className="px-6 py-5">
                      {bootcamp.division ? (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600">
                          {bootcamp.division}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400 dark:text-gray-500">
                          No division
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-5">
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">
                          {(bootcamp as any).enrollmentCount || 0}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          ENROLLED
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      {(bootcamp as any).sessionCount > 0 ? (
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          {(bootcamp as any).sessionCount} sessions
                        </span>
                      ) : (
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          No sessions
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-5">
                      <button
                        onClick={() => handleDeactivate(bootcamp)}
                        className="px-3 py-1.5 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                        title="Deactivate Bootcamp"
                      >
                        Deactivate
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="h-12  bg-gray-50/50"></div>
        {/* Inactive section */}
        <div className="px-6 py-4 bg-gray-50/50 dark:bg-gray-900/30 border-y-2 border-gray-200 dark:border-gray-700 flex items-center gap-3 mt-7">
          <span className="badge-inactive">INACTIVE</span>
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Inactive Bootcamps
          </h2>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
            {inactiveList.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Program Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Division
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
              {inactiveList.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400"
                  >
                    No inactive bootcamps.
                  </td>
                </tr>
              ) : (
                inactiveList.map((bootcamp) => (
                  <tr
                    key={bootcamp._id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700 opacity-75"
                  >
                    <td className="px-6 py-5">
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
                    <td className="px-6 py-5">
                      {bootcamp.division ? (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600">
                          {bootcamp.division}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400 dark:text-gray-500">
                          No division
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-5">
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">
                          {(bootcamp as any).enrollmentCount || 0}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          ENROLLED
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      {(bootcamp as any).sessionCount > 0 ? (
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          {(bootcamp as any).sessionCount} sessions
                        </span>
                      ) : (
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          No sessions
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-5">
                      <button
                        onClick={() => reactivateMutation.mutate(bootcamp._id)}
                        disabled={reactivateMutation.isPending}
                        className="px-3 py-1.5 text-sm font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors disabled:opacity-50"
                        title="Reactivate Bootcamp"
                      >
                        Reactivate
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <BootcampModal
          bootcamp={editingBootcamp}
          onClose={() => {
            setShowModal(false);
            setEditingBootcamp(null);
          }}
          onSubmit={(data) => {
            if (editingBootcamp) {
              updateMutation.mutate({ id: editingBootcamp._id, data });
            } else {
              createMutation.mutate(data);
            }
          }}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      )}

      {showAssignLeadModal && selectedBootcamp && (
        <AssignLeadModal
          bootcamp={selectedBootcamp}
          onClose={() => {
            setShowAssignLeadModal(false);
            setSelectedBootcamp(null);
          }}
          onSubmit={(instructorId) =>
            assignLeadMutation.mutate({
              id: selectedBootcamp._id,
              instructorId,
            })
          }
          isLoading={assignLeadMutation.isPending}
        />
      )}

      {showDeactivateModal && selectedBootcamp && (
        <DeactivateModal
          bootcamp={selectedBootcamp}
          onClose={() => {
            setShowDeactivateModal(false);
            setSelectedBootcamp(null);
          }}
          onConfirm={() => deactivateMutation.mutate(selectedBootcamp._id)}
          isLoading={deactivateMutation.isPending}
        />
      )}
    </div>
  );
};

interface BootcampModalProps {
  bootcamp: Bootcamp | null;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isLoading: boolean;
}

const BootcampModal = ({
  bootcamp,
  onClose,
  onSubmit,
  isLoading,
}: BootcampModalProps) => {
  const [formData, setFormData] = useState({
    name: bootcamp?.name || "",
    description: bootcamp?.description || "",
    division_id: bootcamp?.division || "",
    startDate: bootcamp?.startDate || "",
    endDate: bootcamp?.endDate || "",
    isActive: bootcamp?.isActive ?? true,
  });
  const [instructorSearch, setInstructorSearch] = useState("");
  const [selectedInstructor, setSelectedInstructor] = useState<any>(null);

  const { data: divisions } = useQuery({
    queryKey: ["divisions"],
    queryFn: divisionService.getAll,
  });

  const { data: instructorResults, isLoading: isSearching } = useQuery({
    queryKey: ["users", "instructors", instructorSearch],
    queryFn: () => userService.listUsers(),
    enabled: instructorSearch.length > 0,
  });

  const filteredInstructors =
    instructorResults?.data.filter(
      (user) =>
        user.firstName.toLowerCase().includes(instructorSearch.toLowerCase()) ||
        user.lastName.toLowerCase().includes(instructorSearch.toLowerCase()) ||
        user.email.toLowerCase().includes(instructorSearch.toLowerCase()) ||
        user.username.toLowerCase().includes(instructorSearch.toLowerCase()),
    ) || [];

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

    if (selectedInstructor) {
      submitData.leadInstructor = selectedInstructor._id;
    }

    onSubmit(submitData);
  };

  const handleSelectInstructor = (instructor: any) => {
    setSelectedInstructor(instructor);
    setInstructorSearch("");
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {bootcamp ? "Edit Bootcamp" : "Create Bootcamp"}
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

          {!bootcamp && (
            <div>
              <label className="label">Lead Instructor (Optional)</label>
              {selectedInstructor ? (
                <div className="bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-800 dark:bg-gray-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-xs">
                          {selectedInstructor.firstName.charAt(0)}
                          {selectedInstructor.lastName?.charAt(0) || ""}
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-sm text-gray-900 dark:text-white">
                          {selectedInstructor.firstName}{" "}
                          {selectedInstructor.lastName}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {selectedInstructor.email}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedInstructor(null)}
                      className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                    <input
                      type="text"
                      value={instructorSearch}
                      onChange={(e) => setInstructorSearch(e.target.value)}
                      className="input pl-9"
                      placeholder="Search instructors by name or email"
                    />
                  </div>

                  {instructorSearch && (
                    <div className="mt-2 border border-gray-200 dark:border-gray-700 rounded-lg max-h-48 overflow-y-auto bg-white dark:bg-gray-800">
                      {isSearching ? (
                        <div className="flex items-center justify-center py-6">
                          <Loader2 className="w-5 h-5 animate-spin text-gray-700 dark:text-gray-300" />
                        </div>
                      ) : filteredInstructors.length > 0 ? (
                        <div className="divide-y divide-gray-200 dark:divide-gray-700">
                          {filteredInstructors.map((instructor) => (
                            <button
                              key={instructor._id}
                              type="button"
                              onClick={() => handleSelectInstructor(instructor)}
                              className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
                            >
                              <div className="w-8 h-8 bg-gray-800 dark:bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
                                <span className="text-white font-bold text-xs">
                                  {instructor.firstName.charAt(0)}
                                  {instructor.lastName?.charAt(0) || ""}
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-bold text-sm text-gray-900 dark:text-white truncate">
                                  {instructor.firstName} {instructor.lastName}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                  {instructor.email}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                          <p className="text-sm">No instructors found</p>
                        </div>
                      )}
                    </div>
                  )}
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    You can assign a lead instructor now or later from the
                    bootcamp menu
                  </p>
                </>
              )}
            </div>
          )}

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
              ) : bootcamp ? (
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

interface AssignLeadModalProps {
  bootcamp: Bootcamp;
  onClose: () => void;
  onSubmit: (instructorId: string) => void;
  isLoading: boolean;
}

const AssignLeadModal = ({
  bootcamp,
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
              Assign Lead Instructor
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {bootcamp.name}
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
  bootcamp: Bootcamp;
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
            className="text-gray-400 hover:text-gray-600 dark:text-gray-400 dark:text-gray-500"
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

export default BootcampList;
