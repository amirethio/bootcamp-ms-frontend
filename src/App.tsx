import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./store/authStore";
import Login from "./pages/auth/Login";
import AdminDashboard from "./pages/admin/AdminDashboard";
import StudentDashboard from "./pages/student/StudentDashboard";
import InstructorDashboard from "./pages/instructor/InstructorDashboard";
import BootcampList from "./pages/admin/BootcampList";
import AdminBootcampDetail from "./pages/admin/AdminBootcampDetail";
import StudentBootcampDetail from "./pages/student/StudentBootcampDetail";
import UserManagement from "./pages/admin/UserManagement";
import DivisionManagement from "./pages/admin/DivisionManagement";
import DivisionBootcamps from "./pages/admin/DivisionBootcamps";
// import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import MyBootcamps from "./pages/MyBootcamps";
import QRScannerPage from "./pages/student/QRScannerPage";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./layouts/AdminLayout";
import MainLayout from "./layouts/MainLayout";
import { useQuery } from "@tanstack/react-query";
import myBootcampsService from "./api/services/myBootcamps.service";
import MySubmissions from "./pages/student/MySubmissions";

function App() {
  const { isAuthenticated, user, viewMode } = useAuthStore();

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
      if (!savedTheme) {
        localStorage.setItem("theme", "light");
      }
    }
  }, []);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#1f2937",
            color: "#fff",
            fontWeight: "500",
          },
          success: {
            iconTheme: {
              primary: "#10b981",
              secondary: "#fff",
            },
          },
          error: {
            iconTheme: {
              primary: "#ef4444",
              secondary: "#fff",
            },
          },
        }}
      />
      <Routes>
        <Route
          path="/login"
          element={!isAuthenticated ? <Login /> : <Navigate to="/" />}
        />

        <Route element={<ProtectedRoute />}>
          {user?.role === "Admin" && viewMode === "Admin" ? (
            <Route element={<AdminLayout />}>
              <Route path="/" element={<AdminDashboard />} />
              <Route path="/bootcamps" element={<BootcampList />} />
              <Route path="/bootcamps/:id" element={<AdminBootcampDetail />} />
              <Route path="/users" element={<UserManagement />} />
              <Route path="/divisions" element={<DivisionManagement />} />
              <Route
                path="/divisions/:id/bootcamps"
                element={<DivisionBootcamps />}
              />
              {/* <Route path="/reports" element={<Reports />} /> */}
              <Route path="/settings" element={<Settings />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
          ) : (
            <Route element={<MainLayout />}>
              <Route path="/" element={<DashboardRouter />} />
              <Route path="/my-bootcamps" element={<MyBootcamps />} />
              <Route path="/submissions" element={<MySubmissions />} />
              <Route
                path="/bootcamps/:id"
                element={<StudentBootcampDetail />}
              />
              <Route path="/qr-scanner" element={<QRScannerPage />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
          )}
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

function DashboardRouter() {
  const { data: myBootcamps, isLoading } = useQuery({
    queryKey: ["my-bootcamps"],
    queryFn: myBootcampsService.getMyBootcamps,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-gray-300 border-t-gray-700 rounded-full animate-spin" />
      </div>
    );
  }

  const isInstructor = myBootcamps?.some(
    (b) => b.role === "lead_instructor" || b.role === "helper",
  );

  return isInstructor ? <InstructorDashboard /> : <StudentDashboard />;
}

export default App;
