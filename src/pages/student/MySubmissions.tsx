import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  submissionService,
  Submission,
  UpdateSubmissionDto,
} from "@/api/services/submission.service";
import {
  CheckCircle,
  Clock,
  Upload,
  Loader2,
  X,
  FileText,
  Github,
  ClipboardList,
} from "lucide-react";

const MySubmissions = () => {
  const [statusFilter, setStatusFilter] = useState<
    "All" | "Pending" | "Graded" | "Returned"
  >("All");
  const [showResubmitModal, setShowResubmitModal] = useState(false);
  const [selectedSubmission, setSelectedSubmission] =
    useState<Submission | null>(null);
  const queryClient = useQueryClient();

  const { data: submissions, isLoading } = useQuery({
    queryKey: ["student-submissions"],
    queryFn: () => submissionService.getPersonalSubmissions(),
  });

  const updateSubmissionMutation = useMutation({
    mutationFn: ({
      submissionId,
      data,
    }: {
      submissionId: string;
      data: UpdateSubmissionDto;
    }) => submissionService.updateSubmission(submissionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-submissions"] });
      setShowResubmitModal(false);
      setSelectedSubmission(null);
    },
    onError: (err: any) => {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to update submission";
      alert(msg);
    },
  });

  const filtered =
    submissions?.filter(
      (s) => statusFilter === "All" || s.status === statusFilter,
    ) || [];

  const counts = {
    All: submissions?.length || 0,
    Pending: submissions?.filter((s) => s.status === "Pending").length || 0,
    Graded: submissions?.filter((s) => s.status === "Graded").length || 0,
    Returned:
      submissions?.filter((s) => (s.status as string) === "Returned").length ||
      0,
  };

  const statusBadge = (status: string) => {
    const base =
      "px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide flex items-center gap-1";
    switch (status) {
      case "Graded":
        return `${base} bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400`;
      case "Pending":
        return `${base} bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400`;
      case "Returned":
        return `${base} bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400`;
      default:
        return `${base} bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300`;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700 dark:text-gray-300" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            My Submissions
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            All tasks you have submitted across your bootcamps.
          </p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {(["All", "Pending", "Graded", "Returned"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              statusFilter === s
                ? "bg-gray-900 dark:bg-gray-700 text-white"
                : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
            }`}
          >
            {s}
            <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
              {counts[s]}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <ClipboardList className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="font-bold text-gray-700 dark:text-gray-300">
            No submissions found
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Submissions you make will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((sub) => (
            <div
              key={sub._id}
              className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-3 mb-2">
                    <h3 className="font-bold text-gray-900 dark:text-white">
                      {sub.task?.title || "Task"}
                    </h3>
                    <span className={statusBadge(sub.status)}>
                      {sub.status === "Graded" ? (
                        <CheckCircle className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {sub.status}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      v{sub.version}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <span>Type: {sub.task?.submissionType}</span>
                    <span>•</span>
                    <span>
                      Submitted: {new Date(sub.createdAt).toLocaleDateString()}
                    </span>
                    {sub.status === "Graded" &&
                      sub.score !== undefined &&
                      sub.score !== null && (
                        <>
                          <span>•</span>
                          <span className="font-bold text-gray-900 dark:text-white">
                            Score: {sub.score}
                          </span>
                        </>
                      )}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-3">
                    {sub.fileUrl && (
                      <a
                        href={sub.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-gray-700 dark:text-gray-300 hover:underline"
                      >
                        <FileText className="w-4 h-4" />
                        View File
                      </a>
                    )}
                    {sub.githubLink && (
                      <a
                        href={sub.githubLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-gray-700 dark:text-gray-300 hover:underline"
                      >
                        <Github className="w-4 h-4" />
                        View Link
                      </a>
                    )}
                  </div>

                  {sub.status === "Graded" && sub.instructorFeedback && (
                    <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-900/40 rounded-lg">
                      <p className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1">
                        Instructor Feedback
                      </p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {sub.instructorFeedback}
                      </p>
                    </div>
                  )}
                </div>

                {sub.status !== "Graded" && (
                  <button
                    onClick={() => {
                      setSelectedSubmission(sub);
                      setShowResubmitModal(true);
                    }}
                    className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors flex items-center gap-2 flex-shrink-0"
                  >
                    <Upload className="w-4 h-4" />
                    Resubmit
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showResubmitModal && selectedSubmission && (
        <ResubmitModal
          submission={selectedSubmission}
          isLoading={updateSubmissionMutation.isPending}
          onClose={() => {
            setShowResubmitModal(false);
            setSelectedSubmission(null);
          }}
          onSubmit={(data) =>
            updateSubmissionMutation.mutate({
              submissionId: selectedSubmission._id,
              data,
            })
          }
        />
      )}
    </div>
  );
};

interface ResubmitModalProps {
  submission: Submission;
  onClose: () => void;
  onSubmit: (data: UpdateSubmissionDto) => void;
  isLoading: boolean;
}

const ResubmitModal = ({
  submission,
  onClose,
  onSubmit,
  isLoading,
}: ResubmitModalProps) => {
  const [githubLink, setGithubLink] = useState(submission.githubLink || "");
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: UpdateSubmissionDto = {};
    if (githubLink.trim() && githubLink.trim() !== submission.githubLink) {
      data.githubLink = githubLink.trim();
    }
    if (file) data.file = file;
    if (Object.keys(data).length > 0) onSubmit(data);
    else onClose();
  };

  const requiresFile =
    submission.task?.submissionType === "File" ||
    submission.task?.submissionType === "Both";
  const requiresLink =
    submission.task?.submissionType === "Link" ||
    submission.task?.submissionType === "Both";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Resubmit Task
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {submission.task?.title} (v{submission.version + 1})
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {requiresLink && (
            <div>
              <label className="label">Project Link</label>
              <input
                type="url"
                value={githubLink}
                onChange={(e) => setGithubLink(e.target.value)}
                className="input"
                placeholder="https://github.com/username/repo"
              />
            </div>
          )}

          {requiresFile && (
            <div>
              <label className="label">Upload New File (optional)</label>
              <input
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="input"
              />
              {file && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)}{" "}
                  MB)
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
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : (
                "Resubmit"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MySubmissions;
