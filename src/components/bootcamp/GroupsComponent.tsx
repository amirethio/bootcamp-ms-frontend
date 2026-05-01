import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { groupService, GroupDetails } from '@/api/services/group.service';
import { Group } from '@/types';
import { Plus, Users, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface GroupsComponentProps {
  bootcampId: string;
  canManage: boolean;
}

export const GroupsComponent = ({ bootcampId, canManage }: GroupsComponentProps) => {
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [deletingGroup, setDeletingGroup] = useState<Group | null>(null);
  const [managingMembers, setManagingMembers] = useState<Group | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Remove any incomplete or typo state setter like setSho
  const queryClient = useQueryClient();

  const { data: groups, isLoading, error: groupsError } = useQuery({
    queryKey: ['groups', bootcampId],
    queryFn: () => groupService.getAll(bootcampId),
    retry: 1,
  });

  // Load group details when managing members
  const { data: groupDetails, error: groupDetailsError } = useQuery({
    queryKey: ['group-details', bootcampId, managingMembers?._id],
    queryFn: () => groupService.getById(bootcampId, managingMembers!._id),
    enabled: !!managingMembers,
    retry: 1,
  });

  const createMutation = useMutation({
    mutationFn: (data: { name: string; description?: string; members?: string[] }) =>
      groupService.create(bootcampId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups', bootcampId] });
      queryClient.invalidateQueries({ queryKey: ['available-students', bootcampId] });
      setShowModal(false);
      setEditingGroup(null);
      setError(null);
      toast.success('Group created successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to create group';
      toast.error(message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { name?: string; description?: string } }) =>
      groupService.update(bootcampId, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups', bootcampId] });
      setShowModal(false);
      setEditingGroup(null);
      setError(null);
      toast.success('Group updated successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update group';
      toast.error(message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => groupService.delete(bootcampId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups', bootcampId] });
      toast.success('Group deleted successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to delete group';
      toast.error(message);
    },
  });

  const addMembersMutation = useMutation({
    mutationFn: ({ groupId, members }: { groupId: string; members: string[] }) =>
      groupService.addMembers(bootcampId, groupId, members),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups', bootcampId] });
      queryClient.invalidateQueries({ queryKey: ['group-details', bootcampId, managingMembers?._id] });
      queryClient.invalidateQueries({ queryKey: ['available-students', bootcampId] });
      toast.success('Members added successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to add members';
      toast.error(message);
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: ({ groupId, studentId }: { groupId: string; studentId: string }) =>
      groupService.removeMember(bootcampId, groupId, studentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups', bootcampId] });
      queryClient.invalidateQueries({ queryKey: ['group-details', bootcampId, managingMembers?._id] });
      queryClient.invalidateQueries({ queryKey: ['available-students', bootcampId] });
      toast.success('Member removed successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to remove member';
      toast.error(message);
    },
  });

  const handleEdit = (group: Group) => {
    setEditingGroup(group);
    setShowModal(true);
    setError(null);
  };

  const handleDelete = (group: Group) => {
    setDeletingGroup(group);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (deletingGroup) {
      await deleteMutation.mutateAsync(deletingGroup._id);
      setShowDeleteModal(false);
      setDeletingGroup(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700 dark:text-gray-300" />
      </div>
    );
  }

  if (groupsError) {
    return (
      <div className="text-center py-12">
        <Users className="w-12 h-12 text-red-500 dark:text-red-400 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
          Failed to Load Groups
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          {(groupsError as any)?.response?.data?.message || (groupsError as any)?.message || 'An error occurred while loading groups.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {canManage && (
        <div className="flex justify-end">
          <button
            onClick={() => {
              setEditingGroup(null);
              setShowModal(true);
              setError(null);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Group
          </button>
        </div>
      )}

      {groups && groups.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map((group) => (
            <GroupCard
              key={group._id}
              group={group}
              bootcampId={bootcampId}
              canManage={canManage}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onManageMembers={setManagingMembers}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 dark:text-gray-400">No groups yet</p>
        </div>
      )}

      {showModal && (
        <GroupModal
          group={editingGroup}
          bootcampId={bootcampId}
          onClose={() => {
            setShowModal(false);
            setEditingGroup(null);
            setError(null);
          }}
          onSubmit={(data) => {
            if (editingGroup) {
              updateMutation.mutate({ id: editingGroup._id, data });
            } else {
              createMutation.mutate(data);
            }
          }}
          isLoading={createMutation.isPending || updateMutation.isPending}
          error={error}
        />
      )}

      {managingMembers && (
        groupDetailsError ? (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
              <div className="text-center">
                <Users className="w-12 h-12 text-red-500 dark:text-red-400 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  Failed to Load Group Details
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {(groupDetailsError as any)?.response?.data?.message || (groupDetailsError as any)?.message || 'An error occurred.'}
                </p>
                <button
                  onClick={() => setManagingMembers(null)}
                  className="btn-primary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        ) : groupDetails ? (
          <ManageMembersModal
            group={managingMembers}
            groupDetails={groupDetails}
            bootcampId={bootcampId}
            canManage={canManage}
            onClose={() => setManagingMembers(null)}
            onAddMembers={(members) => addMembersMutation.mutate({ groupId: managingMembers._id, members })}
            onRemoveMember={(studentId) => removeMemberMutation.mutate({ groupId: managingMembers._id, studentId })}
          />
        ) : (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
              <Loader2 className="w-8 h-8 animate-spin text-gray-700 dark:text-gray-300 mx-auto" />
            </div>
          </div>
        )
      )}

      {showDeleteModal && deletingGroup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Delete Group</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Are you sure you want to delete "{deletingGroup.name}"? All members will be removed from this group. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletingGroup(null);
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="btn-primary flex-1 bg-red-600 hover:bg-red-700"
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                ) : (
                  'Delete'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface GroupCardProps {
  group: Group;
  bootcampId: string;
  canManage: boolean;
  onEdit: (group: Group) => void;
  onDelete: (group: Group) => void;
  onManageMembers: (group: Group) => void;
}

const GroupCard = ({ group, bootcampId, canManage, onEdit, onDelete, onManageMembers }: GroupCardProps) => {
  const { data: groupDetails } = useQuery({
    queryKey: ['group-details', bootcampId, group._id],
    queryFn: () => groupService.getById(bootcampId, group._id),
  });

  const memberCount = groupDetails?.members?.length || 0;

  return (
    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">{group.name}</h3>
          {group.description && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{group.description}</p>
          )}
        </div>
        {canManage && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onEdit(group)}
              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium px-3 py-1 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(group)}
              className="text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 font-medium px-3 py-1 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
          <Users className="w-4 h-4" />
          <span className="text-sm">{memberCount} members</span>
        </div>
        <button
          onClick={() => onManageMembers(group)}
          className="text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 font-medium hover:underline"
        >
          {canManage ? 'Manage Members' : 'View Members'}
        </button>
      </div>
    </div>
  );
};

interface GroupModalProps {
  group: Group | null;
  bootcampId: string;
  onClose: () => void;
  onSubmit: (data: { name: string; description?: string; members?: string[] }) => void;
  isLoading: boolean;
  error: string | null;
}

const GroupModal = ({ group, bootcampId, onClose, onSubmit, isLoading, error }: GroupModalProps) => {
  const [formData, setFormData] = useState({
    name: group?.name || '',
    description: group?.description || '',
  });
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);

  // Fetch available students for new group creation
  const { data: availableStudentsData } = useQuery({
    queryKey: ['available-students', bootcampId],
    queryFn: () => groupService.getAvailableStudents(bootcampId),
    enabled: !group, // Only fetch for new groups
  });

  const availableStudents = availableStudentsData || [];

  const toggleStudent = (studentId: string) => {
    setSelectedStudents(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      members: !group ? selectedStudents : undefined, // Only include members for new groups
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">{group ? 'Edit Group' : 'Create Group'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <p className="text-sm text-red-800 dark:text-red-200 font-medium">{error}</p>
            </div>
          )}

          <div>
            <label className="label">Group Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input"
              placeholder="e.g., Team Alpha"
              required
            />
          </div>

          <div>
            <label className="label">Description (Optional)</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input min-h-[100px]"
              placeholder="Describe the group purpose"
            />
          </div>

          {!group && availableStudents.length > 0 && (
            <div>
              <label className="label">Add Students (Optional)</label>
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg max-h-60 overflow-y-auto">
                {availableStudents.map((student: any) => (
                  <label
                    key={student._id}
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                  >
                    <input
                      type="checkbox"
                      checked={selectedStudents.includes(student._id)}
                      onChange={() => toggleStudent(student._id)}
                      className="w-4 h-4"
                    />
                    <div className="w-8 h-8 bg-blue-600 dark:bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-xs">
                        {student.firstName.charAt(0)}
                        {student.lastName?.charAt(0) || ''}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white truncate">
                        {student.firstName} {student.lastName}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{student.email}</p>
                    </div>
                  </label>
                ))}
              </div>
              {selectedStudents.length > 0 && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  {selectedStudents.length} student{selectedStudents.length !== 1 ? 's' : ''} selected
                </p>
              )}
            </div>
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
            <button type="submit" className="btn-primary flex-1" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : group ? (
                'Update'
              ) : (
                'Create'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ManageMembersModalProps {
  group: Group;
  groupDetails: GroupDetails;
  bootcampId: string;
  canManage: boolean;
  onClose: () => void;
  onAddMembers: (members: string[]) => void;
  onRemoveMember: (studentId: string) => void;
}

const ManageMembersModal = ({ group, groupDetails, bootcampId, canManage, onClose, onAddMembers, onRemoveMember }: ManageMembersModalProps) => {
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);

  // Fetch available students from backend (server-side filtering)
  const { data: availableStudentsData } = useQuery({
    queryKey: ['available-students', bootcampId],
    queryFn: () => groupService.getAvailableStudents(bootcampId),
    enabled: canManage,
  });

  const availableStudents = availableStudentsData || [];

  const toggleStudent = (studentId: string) => {
    setSelectedStudents(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleAddSelected = () => {
    if (selectedStudents.length > 0) {
      onAddMembers(selectedStudents);
      setSelectedStudents([]);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {canManage ? 'Manage Members' : 'Group Members'} - {group.name}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">
              {canManage ? 'Current Members' : 'Members'} ({groupDetails.members?.length || 0})
            </h3>
            {groupDetails.members && groupDetails.members.length > 0 ? (
              <div className="space-y-2">
                {groupDetails.members.map((member) => (
                  <div
                    key={member._id}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-800 dark:bg-gray-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold text-xs">
                          {member.user.firstName.charAt(0)}{member.user.lastName?.charAt(0) || ''}
                        </span>
                      </div>
                      <div>
                        <p className="text-gray-900 dark:text-white font-medium">
                          {member.user.firstName} {member.user.lastName || ''}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{member.user.email}</p>
                      </div>
                    </div>
                    {canManage && (
                      <button
                        onClick={() => onRemoveMember(member.user._id)}
                        className="text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 font-medium px-3 py-1 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-sm">No members yet</p>
            )}
          </div>

          {canManage && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide">
                  Add Members ({availableStudents.length} available)
                </h3>
                {selectedStudents.length > 0 && (
                  <button
                    onClick={handleAddSelected}
                    className="btn-primary text-sm py-1.5 px-3"
                  >
                    Add {selectedStudents.length} Selected
                  </button>
                )}
              </div>
              {availableStudents.length > 0 ? (
              <div className="space-y-2">
                {availableStudents.map((student: any) => (
                  <div
                    key={student._id}
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedStudents.includes(student._id)
                        ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-700'
                        : 'bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                    }`}
                    onClick={() => toggleStudent(student._id)}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={selectedStudents.includes(student._id)}
                        onChange={() => toggleStudent(student._id)}
                        className="w-4 h-4 text-blue-600 rounded"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <div className="w-8 h-8 bg-gray-800 dark:bg-gray-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold text-xs">
                          {student.firstName.charAt(0)}{student.lastName?.charAt(0) || ''}
                        </span>
                      </div>
                      <div>
                        <p className="text-gray-900 dark:text-white font-medium">
                          {student.firstName} {student.lastName || ''}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{student.email}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-sm">All students are already in groups</p>
            )}
          </div>
          )}
        </div>
      </div>
    </div>
  );
};
