const fs = require('fs');
const file = 'src/components/bootcamp/SessionsComponent.tsx';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(
  'import { attendanceService } from "@/api/services/attendance.service";',
  'import { attendanceService } from "@/api/services/attendance.service";\nimport { feedbackService } from "@/api/services/feedback.service";'
);

const renderSessionStart = content.indexOf('const renderSession = (session: Session) => {');
const renderSessionEnd = content.indexOf('  return (\n    <div className="space-y-6">');
const oldRenderSession = content.substring(renderSessionStart, renderSessionEnd);

const newRenderSession = `const renderSession = (session: Session) => {
    const myAttendanceRecord =
      !canManage && myAttendance
        ? myAttendance.find(
            (record: any) =>
              record.session &&
              (record.session._id === session._id ||
                record.session === session._id),
          )
        : null;

    return (
      <SessionItem
        key={session._id}
        session={session}
        canManage={canManage}
        myAttendanceRecord={myAttendanceRecord}
        handleStartSession={handleStartSession}
        handleGenerateQR={handleGenerateQR}
        handleEndSession={handleEndSession}
        handleViewFeedback={handleViewFeedback}
        handleViewAttendance={handleViewAttendance}
        handleEdit={handleEdit}
        handleDelete={handleDelete}
        handleSubmitFeedback={handleSubmitFeedback}
        bootcampId={bootcampId}
        startSessionMutation={startSessionMutation}
        generateQRMutation={generateQRMutation}
        endSessionMutation={endSessionMutation}
      />
    );
  };

`;

content = content.replace(oldRenderSession, newRenderSession);

const oldJSX = oldRenderSession.substring(oldRenderSession.indexOf('return (\n      <div'), oldRenderSession.lastIndexOf(';\n  };'));

// The regex to find the View Feedback button section
const regex = /\{session\.status === "Completed" && \(\s*<>\s*<button\s*onClick=\{\(\) => handleViewFeedback\(session\)\}\s*className="px-3 py-1\.5 text-sm font-medium text-purple-600 hover:text-purple-800 hover:bg-purple-50 rounded-lg transition-colors flex items-center gap-1"\s*>\s*<MessageSquare className="w-4 h-4" \/>\s*View Feedback\s*<\/button>/;

const newJSX = oldJSX.replace(regex, `{session.status === "Completed" && (
                <>
                  {feedbackLoading ? (
                    <button disabled className="px-3 py-1.5 text-sm font-medium text-gray-400 bg-gray-50 rounded-lg flex items-center gap-1">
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
                      onClick={() => requestFeedbackMutation.mutate()}
                      disabled={requestFeedbackMutation.isPending}
                      className="px-3 py-1.5 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1"
                    >
                      {requestFeedbackMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />}
                      Request Feedback
                    </button>
                  )}`);

const sessionItemComponent = `

const SessionItem = ({
  session,
  canManage,
  myAttendanceRecord,
  handleStartSession,
  handleGenerateQR,
  handleEndSession,
  handleViewFeedback,
  handleViewAttendance,
  handleEdit,
  handleDelete,
  handleSubmitFeedback,
  bootcampId,
  startSessionMutation,
  generateQRMutation,
  endSessionMutation
}: any) => {
  const queryClient = useQueryClient();
  const { data: feedbackData, isLoading: feedbackLoading } = useQuery({
    queryKey: ['session-feedback', bootcampId, session._id],
    queryFn: () => sessionService.getSessionFeedback(bootcampId, session._id),
    enabled: canManage && session.status === "Completed",
  });

  const requestFeedbackMutation = useMutation({
    mutationFn: () => feedbackService.requestFeedback(bootcampId, session._id),
    onSuccess: () => {
      import("react-hot-toast").then((m) => m.default.success("Feedback requested successfully"));
      queryClient.invalidateQueries({ queryKey: ['session-feedback', bootcampId, session._id] });
    },
    onError: (error: any) => {
      import("react-hot-toast").then((m) => m.default.error(error?.response?.data?.message || "Failed to request feedback"));
    }
  });

  const hasFeedback = feedbackData?.data?.feedbacks?.length > 0;

  ${newJSX}
};
`;

content = content + sessionItemComponent;

fs.writeFileSync(file, content);
console.log('Patched SessionsComponent.tsx');
