import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { taskService } from '@/api/services/task.service';
import { submissionService } from '@/api/services/submission.service';
import { gradingService, GradeSubmissionDto } from '@/api/services/grading.service';
import { Task } from '@/types';
import { Plus, Calendar, CheckCircle, X, Loader2, Upload, Github, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

interface TasksComponentProps {
  bootcampId: string;
  canManage: boolean;
}

export const TasksComponent = ({ bootcampId, canManage }: TasksComponentProps) => {
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks', bootcampId],
    queryFn: () => taskService.getAll(bootcampId),
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Task>) => taskService.create(bootcampId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', bootcampId] });
      queryClient.invalidateQueries({ queryKey: ['bootcamp', bootcampId] });
      setShowModal(false);
      setEditingTask(null);
      setError(null);
      toast.success('Task created successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to create task';
      toast.error(message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Task> }) =>
      taskService.update(bootcampId, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', bootcampId] });
      queryClient.invalidateQueries({ queryKey: ['bootcamp', bootcampId] });
      setShowModal(false);
      setEditingTask(null);
      setError(null);
      toast.success('Task updated successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update task';
      toast.error(message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => taskService.delete(bootcampId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', bootcampId] });
      queryClient.invalidateQueries({ queryKey: ['bootcamp', bootcampId] });
      toast.success('Task deleted successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to delete task';
      toast.error(message);
    },
  });

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setShowModal(true);
    setError(null);
  };

  const handleDelete = (task: Task) => {
    setDeletingTask(task);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (deletingTask) {
      await deleteMutation.mutateAsync(deletingTask._id);
      setShowDeleteModal(false);
      setDeletingTask(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700" />
      </div>
    );
  }

  const now = new Date();
  const upcomingTasks = tasks?.filter((t) => new Date(t.deadline) > now);
  const pastTasks = tasks?.filter((t) => new Date(t.deadline) <= now);

  return (
    <div className="space-y-4">
      {canManage && (
        <div className="flex justify-end">
          <button
            onClick={() => {
              setEditingTask(null);
              setShowModal(true);
              setError(null);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Task
          </button>
        </div>
      )}

      {tasks && tasks.length > 0 ? (
        <div className="space-y-6">
          {upcomingTasks && upcomingTasks.length > 0 && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Upcoming Tasks</h3>
              <div className="space-y-3">
                {upcomingTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    canManage={canManage}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onClick={() => setSelectedTask(task)}
                  />
                ))}
              </div>
            </div>
          )}

          {pastTasks && pastTasks.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Past Tasks</h3>
              <div className="space-y-3">
                {pastTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    canManage={canManage}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onClick={() => setSelectedTask(task)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-12">
          <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 dark:text-gray-400">No tasks yet</p>
        </div>
      )}

      {showModal && (
        <TaskModal
          task={editingTask}
          onClose={() => {
            setShowModal(false);
            setEditingTask(null);
            setError(null);
          }}
          onSubmit={(data) => {
            if (editingTask) {
              updateMutation.mutate({ id: editingTask._id, data });
            } else {
              createMutation.mutate(data);
            }
          }}
          isLoading={createMutation.isPending || updateMutation.isPending}
          error={error}
        />
      )}

      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          bootcampId={bootcampId}
          canManage={canManage}
          onClose={() => setSelectedTask(null)}
        />
      )}

      {showDeleteModal && deletingTask && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Delete Task</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Are you sure you want to delete "{deletingTask.title}"? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletingTask(null);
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

interface TaskCardProps {
  task: Task;
  canManage: boolean;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onClick: () => void;
}

const TaskCard = ({ task, canManage, onEdit, onDelete, onClick }: TaskCardProps) => {
  const isOverdue = new Date(task.deadline) < new Date();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{task.title}</h3>
            {isOverdue && (
              <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs rounded-full font-medium">
                Overdue
              </span>
            )}
          </div>
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">{task.description}</p>
          <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>Due: {new Date(task.deadline).toLocaleDateString()}</span>
            </div>
            {task.maxScore && (
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                <span>Max Score: {task.maxScore}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded">
                {task.submissionType}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 ml-4">
          {canManage ? (
            <>
              <button
                onClick={() => onEdit(task)}
                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium px-3 py-1 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors"
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(task)}
                className="text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 font-medium px-3 py-1 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
              >
                Delete
              </button>
            </>
          ) : (
            <button
              onClick={onClick}
              className="btn-primary text-sm py-2 px-4"
            >
              View Details
            </button>
          )}
        </div>
      </div>
      {canManage && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <button
            onClick={onClick}
            className="text-sm text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100 font-medium hover:underline"
          >
            View Submissions
          </button>
        </div>
      )}
    </div>
  );
};

interface TaskModalProps {
  task: Task | null;
  onClose: () => void;
  onSubmit: (data: Partial<Task>) => void;
  isLoading: boolean;
  error: string | null;
}

const TaskModal = ({ task, onClose, onSubmit, isLoading, error }: TaskModalProps) => {
  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    deadline: task?.deadline ? new Date(task.deadline).toISOString().split('T')[0] : '',
    submissionType: task?.submissionType || 'File' as 'File' | 'Link' | 'Both',
    maxScore: task?.maxScore || 100,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">{task ? 'Edit Task' : 'Create Task'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800 font-medium">{error}</p>
            </div>
          )}

          <div>
            <label className="label">Task Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="input"
              placeholder="e.g., Build a Todo App"
              required
            />
          </div>

          <div>
            <label className="label">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input min-h-[120px]"
              placeholder="Describe the task requirements"
              required
            />
          </div>

          <div>
            <label className="label">Submission Type</label>
            <select
              value={formData.submissionType}
              onChange={(e) => setFormData({ ...formData, submissionType: e.target.value as 'File' | 'Link' | 'Both' })}
              className="input"
              required
            >
              <option value="File">File Upload</option>
              <option value="Link">Link</option>
              <option value="Both">Both (File & Link)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Deadline</label>
              <input
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="label">Max Score</label>
              <input
                type="number"
                value={formData.maxScore}
                onChange={(e) => setFormData({ ...formData, maxScore: parseInt(e.target.value) })}
                className="input"
                min="1"
                required
              />
            </div>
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
            <button type="submit" className="btn-primary flex-1" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : task ? (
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

interface TaskDetailModalProps {
  task: Task;
  bootcampId: string;
  canManage: boolean;
  onClose: () => void;
}

const TaskDetailModal = ({ task, bootcampId, canManage, onClose }: TaskDetailModalProps) => {
  const queryClient = useQueryClient();
  const [githubLink, setGithubLink] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [gradingSubmission, setGradingSubmission] = useState<any | null>(null);
  const [gradeScore, setGradeScore] = useState<number>(0);
  const [gradeFeedback, setGradeFeedback] = useState('');
  const [gradeError, setGradeError] = useState<string | null>(null);

  const { data: submissions } = useQuery({
    queryKey: ['submissions', bootcampId, task._id],
    queryFn: () => taskService.getSubmissions(bootcampId, task._id),
    enabled: canManage,
  });


  const { data: mySubmissions } = useQuery({
    queryKey: ['my-submissions'],
    queryFn: () => submissionService.getPersonalSubmissions(),
    enabled: !canManage,
  });

  const mySubmission = mySubmissions?.find(s => s.task._id === task._id);

  const submitMutation = useMutation({
    mutationFn: (data: { githubLink?: string; file?: File }) =>
      submissionService.submitTask(task._id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-submissions'] });
      setSubmitSuccess('Task submitted successfully!');
      setGithubLink('');
      setSelectedFile(null);
      setTimeout(() => {
        setSubmitSuccess(null);
        onClose();
      }, 2000);
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to submit task. Please try again.';
      setSubmitError(message);
    },
  });

  const gradeMutation = useMutation({
    mutationFn: (data: GradeSubmissionDto) =>
      gradingService.gradeSubmission(bootcampId, gradingSubmission._id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['submissions', bootcampId, task._id] });
      setGradingSubmission(null);
      setGradeScore(0);
      setGradeFeedback('');
      setSubmitSuccess('Submission graded successfully!');
      setTimeout(() => setSubmitSuccess(null), 3000);
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to grade submission. Please try again.';
      setGradeError(message);
    },
  });

  const returnMutation = useMutation({
    mutationFn: (feedback: string) =>
      gradingService.returnForResubmission(bootcampId, gradingSubmission._id, { instructorFeedback: feedback }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['submissions', bootcampId, task._id] });
      setGradingSubmission(null);
      setGradeFeedback('');
      setSubmitSuccess('Submission returned for resubmission!');
      setTimeout(() => setSubmitSuccess(null), 3000);
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to return submission. Please try again.';
      setGradeError(message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const needsFile = task.submissionType === 'File' || task.submissionType === 'Both';
    const needsGithub = task.submissionType === 'Link' || task.submissionType === 'Both';

    if (needsFile && !selectedFile) {
      setSubmitError('Please select a file to upload');
      return;
    }

    if (needsGithub && !githubLink.trim()) {
      setSubmitError('Please provide a link');
      return;
    }

    submitMutation.mutate({
      githubLink: githubLink.trim() || undefined,
      file: selectedFile || undefined,
    });
  };

  const handleGradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGradeError(null);

    if (gradeScore < 0 || gradeScore > task.maxScore) {
      setGradeError(`Score must be between 0 and ${task.maxScore}`);
      return;
    }

    if (!gradeFeedback.trim()) {
      setGradeError('Please provide feedback');
      return;
    }

    gradeMutation.mutate({
      score: gradeScore,
      instructorFeedback: gradeFeedback,
    });
  };

  const handleReturnSubmission = () => {
    if (!gradeFeedback.trim()) {
      setGradeError('Please provide feedback for resubmission');
      return;
    }

    returnMutation.mutate(gradeFeedback);
  };

  const openGradingModal = (submission: any) => {
    setGradingSubmission(submission);
    setGradeScore(submission.score || 0);
    setGradeFeedback(submission.instructorFeedback || '');
    setGradeError(null);
  };

  const isOverdue = new Date(task.deadline) < new Date();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">{task.title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-2">Description</h3>
            <p className="text-gray-900 dark:text-white">{task.description}</p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-2">Deadline</h3>
              <p className="text-gray-900 font-semibold">{new Date(task.deadline).toLocaleDateString()}</p>
              {isOverdue && (
                <span className="text-xs text-red-600 font-medium">Overdue</span>
              )}
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-2">Max Score</h3>
              <p className="text-gray-900 font-semibold">{task.maxScore}</p>
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-2">Submission Type</h3>
              <p className="text-gray-900 font-semibold">{task.submissionType}</p>
            </div>
          </div>

          {canManage && submissions && (
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-3">
                Submissions ({submissions.length})
              </h3>
              {submitSuccess && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
                  <p className="text-sm text-green-800 font-medium">{submitSuccess}</p>
                </div>
              )}
              {submissions.length > 0 ? (
                <div className="space-y-3">
                  {submissions.map((submission) => (
                    <div key={submission._id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <p className="text-gray-900 font-medium">
                            {typeof submission.student === 'object' ? `${submission.student.firstName} ${submission.student.lastName}` : 'Student'}
                          </p>
                          <p className="text-sm text-gray-500">
                            Submitted: {new Date(submission.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-medium px-2 py-1 rounded ${
                            submission.status === 'Graded' ? 'bg-green-100 text-green-700' :
                            submission.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {submission.status}
                          </span>
                          {submission.score !== undefined && (
                            <span className="text-green-600 font-bold">
                              {submission.score}/{task.maxScore}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2 mb-3">
                        {submission.fileUrl && (
                          <div className="flex items-center gap-2 text-sm">
                            <Upload className="w-4 h-4 text-gray-500" />
                            <a
                              href={submission.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline flex items-center gap-1"
                            >
                              View Submitted File
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        )}
                        {submission.githubLink && (
                          <div className="flex items-center gap-2 text-sm">
                            <Github className="w-4 h-4 text-gray-500" />
                            <a
                              href={submission.githubLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline flex items-center gap-1"
                            >
                              {submission.githubLink}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        )}
                        {submission.instructorFeedback && (
                          <div className="mt-2 pt-2 border-t border-gray-200">
                            <p className="text-xs font-medium text-gray-500 mb-1">Feedback:</p>
                            <p className="text-sm text-gray-700">{submission.instructorFeedback}</p>
                          </div>
                        )}
                      </div>

                      {submission.status !== 'Graded' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => openGradingModal(submission)}
                            className="btn-primary text-sm py-2 px-4 flex-1"
                          >
                            Grade Submission
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No submissions yet</p>
              )}
            </div>
          )}

          {!canManage && (
            <div>
              {mySubmission ? (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-3">Your Submission</h3>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Status:</span>{' '}
                      <span className={`font-semibold ${
                        mySubmission.status === 'Graded' ? 'text-green-600' :
                        mySubmission.status === 'Pending' ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {mySubmission.status}
                      </span>
                    </p>
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Submitted:</span> {new Date(mySubmission.createdAt).toLocaleString()}
                    </p>
                    {mySubmission.fileUrl && (
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">File:</span>{' '}
                        <a href={mySubmission.fileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                          View File
                        </a>
                      </p>
                    )}
                    {mySubmission.githubLink && (
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">GitHub:</span>{' '}
                        <a href={mySubmission.githubLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                          {mySubmission.githubLink}
                        </a>
                      </p>
                    )}
                    {mySubmission.score !== undefined && (
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Score:</span>{' '}
                        <span className="text-green-600 font-bold">{mySubmission.score}/{task.maxScore}</span>
                      </p>
                    )}
                    {mySubmission.instructorFeedback && (
                      <div className="mt-3 pt-3 border-t border-blue-200">
                        <p className="text-sm font-medium text-gray-700 mb-1">Instructor Feedback:</p>
                        <p className="text-sm text-gray-600">{mySubmission.instructorFeedback}</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h3 className="text-lg font-bold text-gray-900">Submit Your Work</h3>

                  {submitSuccess && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <p className="text-sm text-green-800 font-medium">{submitSuccess}</p>
                    </div>
                  )}

                  {submitError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <p className="text-sm text-red-800 font-medium">{submitError}</p>
                    </div>
                  )}

                  {(task.submissionType === 'File' || task.submissionType === 'Both') && (
                    <div>
                      <label className="label">Upload File</label>
                      <div className="flex items-center gap-3">
                        <label className="flex-1 cursor-pointer">
                          <div className="input flex items-center gap-2">
                            <Upload className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-600">
                              {selectedFile ? selectedFile.name : 'Choose a file...'}
                            </span>
                          </div>
                          <input
                            type="file"
                            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                            className="hidden"
                          />
                        </label>
                        {selectedFile && (
                          <button
                            type="button"
                            onClick={() => setSelectedFile(null)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {(task.submissionType === 'Link' || task.submissionType === 'Both') && (
                    <div>
                      <label className="label">Project Link</label>
                      <div className="relative">
                        <Github className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input
                          type="url"
                          value={githubLink}
                          onChange={(e) => setGithubLink(e.target.value)}
                          className="input pl-10"
                          placeholder="https://github.com/username/repo or any project link"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn-primary w-full"
                    disabled={submitMutation.isPending}
                  >
                    {submitMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                    ) : (
                      'Submit Task'
                    )}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      {gradingSubmission && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
              <h3 className="text-xl font-bold text-gray-900">Grade Submission</h3>
              <button
                onClick={() => {
                  setGradingSubmission(null);
                  setGradeError(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <p className="text-sm">
                  <span className="font-medium text-gray-700">Student:</span>{' '}
                  <span className="text-gray-900">
                    {typeof gradingSubmission.student === 'object'
                      ? `${gradingSubmission.student.firstName} ${gradingSubmission.student.lastName}`
                      : 'Student'}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-medium text-gray-700">Submitted:</span>{' '}
                  <span className="text-gray-900">{new Date(gradingSubmission.createdAt).toLocaleString()}</span>
                </p>
                {gradingSubmission.fileUrl && (
                  <div className="flex items-center gap-2 text-sm">
                    <Upload className="w-4 h-4 text-gray-500" />
                    <a
                      href={gradingSubmission.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline flex items-center gap-1"
                    >
                      View File
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
                {gradingSubmission.githubLink && (
                  <div className="flex items-center gap-2 text-sm">
                    <Github className="w-4 h-4 text-gray-500" />
                    <a
                      href={gradingSubmission.githubLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline flex items-center gap-1"
                    >
                      Project Link
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>

              {gradeError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-sm text-red-800 font-medium">{gradeError}</p>
                </div>
              )}

              <form onSubmit={handleGradeSubmit} className="space-y-4">
                <div>
                  <label className="label">Score (out of {task.maxScore})</label>
                  <input
                    type="number"
                    value={gradeScore}
                    onChange={(e) => setGradeScore(parseInt(e.target.value) || 0)}
                    className="input"
                    min="0"
                    max={task.maxScore}
                    required
                  />
                </div>

                <div>
                  <label className="label">Instructor Feedback</label>
                  <textarea
                    value={gradeFeedback}
                    onChange={(e) => setGradeFeedback(e.target.value)}
                    className="input min-h-[120px]"
                    placeholder="Provide feedback to the student..."
                    required
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleReturnSubmission}
                    className="btn-secondary flex-1"
                    disabled={gradeMutation.isPending || returnMutation.isPending}
                  >
                    {returnMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                    ) : (
                      'Return for Resubmission'
                    )}
                  </button>
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                    disabled={gradeMutation.isPending || returnMutation.isPending}
                  >
                    {gradeMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                    ) : (
                      'Submit Grade'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
