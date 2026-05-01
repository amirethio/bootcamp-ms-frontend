import { useState, useEffect, useRef } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
  useQueries,
} from "@tanstack/react-query";
import { sessionService } from "@/api/services/session.service";
import { userService } from "@/api/services/user.service";
import { bootcampService } from "@/api/services/bootcamp.service";
import {
  attendanceQRService,
  QRCodeData,
} from "@/api/services/attendanceQR.service";
import { attendanceService } from "@/api/services/attendance.service";
import { feedbackService } from "@/api/services/feedback.service";
import { QRAttendanceModal } from "./attendance/QRAttendanceModal";
import { SessionFeedbackModal } from "./SessionFeedbackModal";
import { SessionAttendanceModal } from "./SessionAttendanceModal";
import { SubmitFeedbackModal } from "./SubmitFeedbackModal";
import { Session } from "@/types";
import {
  Plus,
  Calendar,
  Clock,
  MapPin,
  X,
  Loader2,
  Link as LinkIcon,
  Search,
  QrCode,
  Play,
  Square,
  MessageSquare,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";

interface SessionsComponentProps {
  bootcampId: string;
  canManage: boolean;
}

export const SessionsComponent = ({
  bootcampId,
  canManage,
}: SessionsComponentProps) => {
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [showSubmitFeedbackModal, setShowSubmitFeedbackModal] = useState(false);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [deletingSession, setDeletingSession] = useState<Session | null>(null);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [qrData, setQrData] = useState<QRCodeData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const {
    data: sessions,
    isLoading,
    error: sessionsError,
  } = useQuery({
    queryKey: ["sessions", bootcampId],
    queryFn: () => sessionService.getAll(bootcampId),
    retry: 1,
  });

  const { data: bootcamp } = useQuery({
    queryKey: ["bootcamp", bootcampId],
    queryFn: () => bootcampService.getByIdForUser(bootcampId),
    enabled: !!bootcampId,
  });

  // Fetch student's own attendance for completed sessions (only for students)
  const { data: myAttendance } = useQuery({
    queryKey: ["my-attendance", bootcampId],
    queryFn: () => attendanceService.getPersonalAttendance(bootcampId),
    enabled: !canManage && !!bootcampId,
  });

  const completedSessionsData =
    sessions?.filter((s) => s.status === "Completed") || [];

  const feedbackQueries = useQueries({
    queries: completedSessionsData.map((session) => ({
      queryKey: ["session-feedback", bootcampId, session._id],
      queryFn: () => sessionService.getSessionFeedback(bootcampId, session._id),
      enabled: canManage,
    })),
  });

  const requestFeedbackMutation = useMutation({
    mutationFn: (sessionId: string) =>
      feedbackService.requestFeedback(bootcampId, sessionId),
    onSuccess: (_, sessionId) => {
      queryClient.invalidateQueries({
        queryKey: ["session-feedback", bootcampId, sessionId],
      });
      toast.success("Feedback requested successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to request feedback",
      );
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Session>) =>
      sessionService.create(bootcampId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions", bootcampId] });
      queryClient.invalidateQueries({ queryKey: ["bootcamp", bootcampId] });
      setShowModal(false);
      setEditingSession(null);
      setError(null);
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        "Failed to create session. Please try again.";
      setError(message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Session> }) =>
      sessionService.update(bootcampId, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions", bootcampId] });
      queryClient.invalidateQueries({ queryKey: ["bootcamp", bootcampId] });
      setShowModal(false);
      setEditingSession(null);
      setError(null);
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        "Failed to update session. Please try again.";
      setError(message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => sessionService.delete(bootcampId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions", bootcampId] });
      queryClient.invalidateQueries({ queryKey: ["bootcamp", bootcampId] });
      setShowDeleteModal(false);
      setDeletingSession(null);
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        "Failed to delete session. Please try again.";
      setError(message);
      setTimeout(() => setError(null), 5000);
      setShowDeleteModal(false);
    },
  });

  const handleEdit = (session: Session) => {
    setEditingSession(session);
    setShowModal(true);
    setError(null);
  };

  const handleDelete = (session: Session) => {
    setDeletingSession(session);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (deletingSession) {
      await deleteMutation.mutateAsync(deletingSession._id);
      setShowDeleteModal(false);
      setDeletingSession(null);
    }
  };

  const generateQRMutation = useMutation({
    mutationFn: (sessionId: string) =>
      attendanceQRService.generateQR(sessionId),
    onSuccess: (data) => {
      setQrData(data);
      setShowQRModal(true);
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || "Failed to generate QR code";
      setError(message);
      setTimeout(() => setError(null), 5000);
    },
  });

  const deactivateQRMutation = useMutation({
    mutationFn: (sessionId: string) =>
      attendanceQRService.deactivateQR(sessionId),
    onSuccess: () => {
      setShowQRModal(false);
      setQrData(null);
      setSelectedSession(null);
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || "Failed to deactivate QR code";
      setError(message);
      setTimeout(() => setError(null), 5000);
    },
  });

  const startSessionMutation = useMutation({
    mutationFn: (sessionId: string) =>
      sessionService.startSession(bootcampId, sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions", bootcampId] });
      toast.success("Session started successfully");
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || "Failed to start session";
      toast.error(message);
    },
  });

  const endSessionMutation = useMutation({
    mutationFn: (sessionId: string) =>
      sessionService.endSession(bootcampId, sessionId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["sessions", bootcampId] });
      const summary = data.data.summary;
      toast.success(
        `Session ended. Attendance: ${summary.markedBefore + summary.markedNow} present, ${summary.absent} absent, ${summary.excused} excused`,
      );
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Failed to end session";
      toast.error(message);
    },
  });

  const handleGenerateQR = (session: Session) => {
    setSelectedSession(session);
    generateQRMutation.mutate(session._id);
  };

  const handleCloseQR = () => {
    if (selectedSession && qrData?.isActive) {
      deactivateQRMutation.mutate(selectedSession._id);
    } else {
      setShowQRModal(false);
      setQrData(null);
      setSelectedSession(null);
    }
  };

  const handleStartSession = (session: Session) => {
    startSessionMutation.mutate(session._id);
  };

  const handleEndSession = (session: Session) => {
    endSessionMutation.mutate(session._id);
  };

  const handleViewFeedback = (session: Session) => {
    setSelectedSession(session);
    setShowFeedbackModal(true);
  };

  const handleViewAttendance = (session: Session) => {
    setSelectedSession(session);
    setShowAttendanceModal(true);
  };

  const handleSubmitFeedback = (session: Session) => {
    setSelectedSession(session);
    setShowSubmitFeedbackModal(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700 dark:text-gray-300" />
      </div>
    );
  }

  if (sessionsError) {
    return (
      <div className="text-center py-12">
        <Calendar className="w-12 h-12 text-red-500 dark:text-red-400 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
          Failed to Load Sessions
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          {(sessionsError as any)?.response?.data?.message ||
            (sessionsError as any)?.message ||
            "An error occurred while loading sessions."}
        </p>
      </div>
    );
  }

  // Group sessions by status
  const scheduledSessions =
    sessions?.filter((s) => s.status === "Scheduled") || [];
  const inProgressSessions =
    sessions?.filter((s) => s.status === "In Progress") || [];
  const completedSessions =
    sessions?.filter((s) => s.status === "Completed") || [];
  const cancelledSessions =
    sessions?.filter((s) => s.status === "Cancelled") || [];

  const renderSession = (session: Session) => {
    // Find student's attendance status for this session
    const myAttendanceRecord =
      !canManage && myAttendance
        ? myAttendance.find(
            (record: any) =>
              record.session &&
              (record.session._id === session._id ||
                record.session === session._id),
          )
        : null;

    const completedIndex = completedSessionsData.findIndex(
      (s) => s._id === session._id,
    );
    const feedbackQuery =
      completedIndex >= 0 ? feedbackQueries[completedIndex] : null;
    const hasFeedback = (feedbackQuery?.data?.data?.feedbacks?.length || 0) > 0;
    const feedbackLoading = feedbackQuery?.isLoading;

    const isStartingThis =
      startSessionMutation.isPending &&
      startSessionMutation.variables === session._id;
    const isGeneratingQRThis =
      generateQRMutation.isPending &&
      generateQRMutation.variables === session._id;
    const isEndingThis =
      endSessionMutation.isPending &&
      endSessionMutation.variables === session._id;
    const isRequestingFeedbackThis =
      requestFeedbackMutation.isPending &&
      requestFeedbackMutation.variables === session._id;

    return (
      <div
        key={session._id}
        className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 shadow-sm"
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                {session.title}
              </h3>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  session.type === "online"
                    ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                    : "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                }`}
              >
                {session.type === "online" ? "Online" : "On-site"}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  session.status === "Scheduled"
                    ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300"
                    : session.status === "In Progress"
                      ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                      : session.status === "Completed"
                        ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                        : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                }`}
              >
                {session.status}
              </span>
              {!canManage &&
                myAttendanceRecord &&
                session.status === "Completed" && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                      myAttendanceRecord.status === "Present"
                        ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                        : myAttendanceRecord.status === "Late"
                          ? "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300"
                          : myAttendanceRecord.status === "Excused"
                            ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300"
                            : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                    }`}
                  >
                    {myAttendanceRecord.status}
                  </span>
                )}
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
              {session.description}
            </p>
            <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>{new Date(session.startTime).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>
                  {new Date(session.startTime).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  -{" "}
                  {new Date(session.endTime).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              {session.type === "onPlace" && session.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>{session.location}</span>
                </div>
              )}
              {session.type === "online" && session.link && (
                <div className="flex items-center gap-2">
                  <LinkIcon className="w-4 h-4" />
                  <a
                    href={session.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Join Session
                  </a>
                </div>
              )}
            </div>
          </div>
          {canManage ? (
            <div className="flex items-center gap-2">
              {session.status === "Scheduled" && (
                <button
                  onClick={() => handleStartSession(session)}
                  className="px-3 py-1.5 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={isStartingThis}
                >
                  {isStartingThis ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  Start Session
                </button>
              )}
              {session.status === "In Progress" && (
                <>
                  <button
                    onClick={() => handleGenerateQR(session)}
                    className="px-3 py-1.5 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isGeneratingQRThis}
                  >
                    {isGeneratingQRThis ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <QrCode className="w-4 h-4" />
                    )}
                    QR Code
                  </button>
                  <button
                    onClick={() => handleEndSession(session)}
                    className="px-3 py-1.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isEndingThis}
                  >
                    {isEndingThis ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                    End Session
                  </button>
                </>
              )}
              {session.status === "Completed" && (
                <>
                  {feedbackLoading ? (
                    <button
                      disabled
                      className="px-3 py-1.5 text-sm font-medium text-gray-400 bg-gray-50 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Loading...
                    </button>
                  ) : hasFeedback ? (
                    <button
                      onClick={() => handleViewFeedback(session)}
                      className="px-3 py-1.5 text-sm font-medium text-purple-600 hover:text-purple-800 hover:bg-purple-50 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <MessageSquare className="w-4 h-4" />
                      View Feedback
                    </button>
                  ) : (
                    <button
                      onClick={() =>
                        requestFeedbackMutation.mutate(session._id)
                      }
                      disabled={isRequestingFeedbackThis}
                      className="px-3 py-1.5 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isRequestingFeedbackThis ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <MessageSquare className="w-4 h-4" />
                      )}
                      Request Feedback
                    </button>
                  )}
                  <button
                    onClick={() => handleViewAttendance(session)}
                    className="px-3 py-1.5 text-sm font-medium text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors flex items-center gap-1"
                  >
                    <Users className="w-4 h-4" />
                    View Attendance
                  </button>
                </>
              )}
              {session.status !== "Completed" && (
                <button
                  onClick={() => handleEdit(session)}
                  className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Edit
                </button>
              )}
              <button
                onClick={() => handleDelete(session)}
                className="px-3 py-1.5 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {session.status === "Completed" && (
                <button
                  onClick={() => handleSubmitFeedback(session)}
                  className="px-3 py-1.5 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors flex items-center gap-1"
                >
                  <MessageSquare className="w-4 h-4" />
                  Submit Feedback
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {canManage && (
        <div className="flex justify-end">
          <button
            onClick={() => {
              setEditingSession(null);
              setShowModal(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Session
          </button>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-800 font-medium">{error}</p>
        </div>
      )}

      {sessions && sessions.length > 0 ? (
        <div className="space-y-6">
          {/* In Progress Sessions */}
          {inProgressSessions.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                In Progress ({inProgressSessions.length})
              </h3>
              <div className="space-y-3">
                {inProgressSessions.map(renderSession)}
              </div>
            </div>
          )}

          {/* Scheduled Sessions */}
          {scheduledSessions.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Upcoming Sessions ({scheduledSessions.length})
              </h3>
              <div className="space-y-3">
                {scheduledSessions.map(renderSession)}
              </div>
            </div>
          )}

          {/* Completed Sessions */}
          {completedSessions.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Completed Sessions ({completedSessions.length})
              </h3>
              <div className="space-y-3">
                {completedSessions.map(renderSession)}
              </div>
            </div>
          )}

          {/* Cancelled Sessions */}
          {cancelledSessions.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Cancelled Sessions ({cancelledSessions.length})
              </h3>
              <div className="space-y-3">
                {cancelledSessions.map(renderSession)}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-12">
          <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 dark:text-gray-400">No sessions yet</p>
        </div>
      )}

      {showModal && (
        <SessionModal
          bootcamp={bootcamp}
          session={editingSession}
          onClose={() => {
            setShowModal(false);
            setEditingSession(null);
            setError(null);
          }}
          onSubmit={(data) => {
            if (editingSession) {
              updateMutation.mutate({ id: editingSession._id, data });
            } else {
              createMutation.mutate(data);
            }
          }}
          isLoading={createMutation.isPending || updateMutation.isPending}
          error={error}
          setError={setError}
        />
      )}

      {showDeleteModal && deletingSession && (
        <DeleteSessionModal
          session={deletingSession}
          onClose={() => {
            setShowDeleteModal(false);
            setDeletingSession(null);
          }}
          onConfirm={confirmDelete}
          isLoading={deleteMutation.isPending}
        />
      )}

      {showQRModal && selectedSession && qrData && (
        <QRAttendanceModal
          session={selectedSession}
          bootcampId={bootcampId}
          qrData={qrData}
          onClose={handleCloseQR}
        />
      )}

      {showFeedbackModal && selectedSession && (
        <SessionFeedbackModal
          bootcampId={bootcampId}
          session={selectedSession}
          onClose={() => {
            setShowFeedbackModal(false);
            setSelectedSession(null);
          }}
        />
      )}

      {showAttendanceModal && selectedSession && (
        <SessionAttendanceModal
          bootcampId={bootcampId}
          session={selectedSession}
          onClose={() => {
            setShowAttendanceModal(false);
            setSelectedSession(null);
          }}
        />
      )}

      {showSubmitFeedbackModal && selectedSession && (
        <SubmitFeedbackModal
          session={selectedSession}
          onClose={() => {
            setShowSubmitFeedbackModal(false);
            setSelectedSession(null);
          }}
        />
      )}
    </div>
  );
};

interface SessionModalProps {
  bootcamp: any;
  session: Session | null;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isLoading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
}

const SessionModal = ({
  bootcamp,
  session,
  onClose,
  onSubmit,
  isLoading,
  error,
  setError,
}: SessionModalProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: session?.title || "",
    description: session?.description || "",
    type: (session as any)?.type || "online",
    startTime: session?.startTime
      ? new Date(session.startTime).toISOString().slice(0, 16)
      : "",
    duration: 90, // Default 90 minutes
    location: (session as any)?.location || "Lab_A",
    link: (session as any)?.link || "",
  });

  // Load all users immediately
  const { data: allUsers, isLoading: isLoadingUsers } = useQuery({
    queryKey: ["users", "all"],
    queryFn: () => userService.listUsers(),
  });

  const filteredUsers =
    allUsers?.data.filter(
      (user) =>
        searchQuery === "" ||
        user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.username.toLowerCase().includes(searchQuery.toLowerCase()),
    ) || [];
 const teacherInitializedRef = useRef(false);

 useEffect(() => {
   if (teacherInitializedRef.current) return;
   if (session && allUsers?.data) {
     const teacherId =
       typeof (session as any).teacher === "string"
         ? (session as any).teacher
         : (session as any).teacher?._id;
     if (teacherId) {
       const found = allUsers.data.find((u) => u._id === teacherId);
       if (found) {
         setSelectedTeacher(found);
         teacherInitializedRef.current = true;
       }
     }
   }
 }, [session, allUsers]);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedTeacher) {
      setError("Please select a teacher");
      return;
    }

    if (!formData.title.trim()) {
      setError("Please enter a session title");
      return;
    }

    if (!formData.startTime) {
      setError("Please select a start time");
      return;
    }

    if (formData.type === "online" && !formData.link.trim()) {
      setError("Please enter a meeting link for online session");
      return;
    }

    if (formData.type === "onPlace" && !formData.location) {
      setError("Please select a location for on-site session");
      return;
    }

    // Calculate end time from start time + duration
    const startTime = new Date(formData.startTime);
    const endTime = new Date(startTime.getTime() + formData.duration * 60000); // duration in milliseconds

    // Get division ID from bootcamp
    const divisionId =
      bootcamp?.division_id?._id || bootcamp?.division_id || "";

    if (!divisionId) {
      setError(
        "Bootcamp division information is missing. Please contact administrator.",
      );
      return;
    }

    const payload: any = {
      title: formData.title,
      description: formData.description,
      type: formData.type,
      teacher: selectedTeacher._id,
      division: divisionId,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
    };

    if (formData.type === "online") {
      payload.link = formData.link;
      payload.location = undefined;
    } else {
      payload.location = formData.location;
      payload.link = undefined;
    }

    console.log("Session payload:", payload);
    onSubmit(payload);
  };

  const handleSelectTeacher = (user: any) => {
    setSelectedTeacher(user);
    setSearchQuery("");
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {session ? "Edit Session" : "Create Session"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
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
            <label className="label">Session Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="input"
              placeholder="e.g., Introduction to React"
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
              className="input min-h-[80px]"
              placeholder="What will be covered in this session?"
            />
          </div>

          <div>
            <label className="label">Session Type</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="online"
                  checked={formData.type === "online"}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium text-gray-700">
                  Online
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="onPlace"
                  checked={formData.type === "onPlace"}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium text-gray-700">
                  On-site
                </span>
              </label>
            </div>
          </div>

          {formData.type === "online" ? (
            <div>
              <label className="label">Meeting Link</label>
              <input
                type="url"
                value={formData.link}
                onChange={(e) =>
                  setFormData({ ...formData, link: e.target.value })
                }
                className="input"
                placeholder="https://zoom.us/j/..."
                required
              />
            </div>
          ) : (
            <div>
              <label className="label">Location</label>
              <select
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                className="input"
                required
              >
                <option value="Lab_A">Lab A</option>
                <option value="Lab_B">Lab B</option>
              </select>
            </div>
          )}

          <div>
            <label className="label">Teacher</label>
            {selectedTeacher ? (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">
                        {selectedTeacher.firstName.charAt(0)}
                        {selectedTeacher.lastName?.charAt(0) || ""}
                      </span>
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">
                        {selectedTeacher.firstName} {selectedTeacher.lastName}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {selectedTeacher.email}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedTeacher(null)}
                    className="text-gray-400 hover:text-gray-600 dark:text-gray-400"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="relative mb-2">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input pl-10"
                    placeholder="Search by name, email, or username"
                  />
                </div>

                <div className="border border-gray-200 rounded-lg max-h-60 overflow-y-auto">
                  {isLoadingUsers ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-gray-700" />
                    </div>
                  ) : filteredUsers.length > 0 ? (
                    <div className="divide-y divide-gray-200">
                      {filteredUsers.map((user) => (
                        <button
                          key={user._id}
                          type="button"
                          onClick={() => handleSelectTeacher(user)}
                          className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors text-left"
                        >
                          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-sm">
                              {user.firstName.charAt(0)}
                              {user.lastName?.charAt(0) || ""}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-gray-900 truncate">
                              {user.firstName} {user.lastName}
                            </p>
                            <p className="text-sm text-gray-500 truncate">
                              {user.email}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <p className="text-sm">No users found</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Start Time</label>
              <input
                type="datetime-local"
                value={formData.startTime}
                onChange={(e) =>
                  setFormData({ ...formData, startTime: e.target.value })
                }
                className="input"
                required
              />
            </div>
            <div>
              <label className="label">Duration (minutes)</label>
              <input
                type="number"
                value={formData.duration}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    duration: parseInt(e.target.value) || 0,
                  })
                }
                className="input"
                min="30"
                step="15"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                End time will be calculated automatically
              </p>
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
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : session ? (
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

interface DeleteSessionModalProps {
  session: Session;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
}

const DeleteSessionModal = ({
  session,
  onClose,
  onConfirm,
  isLoading,
}: DeleteSessionModalProps) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Delete Session
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            disabled={isLoading}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-800 dark:text-red-200 font-medium">
              ⚠️ This action cannot be undone
            </p>
          </div>

          <p className="text-gray-700 dark:text-gray-300 mb-4">
            Are you sure you want to delete this session?
          </p>

          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg space-y-2">
            <h3 className="font-bold text-gray-900 dark:text-white">
              {session.title}
            </h3>
            {session.description && (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {session.description}
              </p>
            )}
            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>{new Date(session.startTime).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>
                  {new Date(session.startTime).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="btn-secondary flex-1"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin mx-auto" />
            ) : (
              "Delete Session"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
