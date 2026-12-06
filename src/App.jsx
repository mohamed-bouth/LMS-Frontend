import { useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import { useSelector } from "react-redux";

import RoleGuard from "./components/guard/RoleGuard.jsx";
import AuthenticatedLayout from "./layouts/AuthenticatedLayout.jsx";
import GuestLayout from "./layouts/GuestLayout.jsx";

import LoginPage from "./features/auth/pages/LoginPage.jsx";
import RegisterPage from "./features/auth/pages/RegisterPage.jsx";
import ProfilePage from "./features/profile/pages/ProfilePage.jsx";
import AdminCoursesPage from "./features/courses/pages/admin/AdminCoursesPage.jsx";
import CreateCoursePage from "./features/courses/pages/admin/CreateCoursePage.jsx";
import EditCoursePage from "./features/courses/pages/admin/EditCoursePage.jsx";
import AdminCourseDetailsPage from "./features/courses/pages/admin/CourseDetailsPage.jsx";
import MyEnrollmentsPage from "./features/enrollments/pages/learner/MyEnrollmentsPage.jsx";
import PublicCoursesPage from "./features/courses/pages/public/PublicCoursesPage.jsx";
import CourseDetailsPage from "./features/courses/pages/learner/CourseDetailsPage.jsx";
import DashboardPage from "./features/dashboard/pages/DashboardPage.jsx";
import AdminUsersPage from "./features/users/pages/admin/AdminUsersPage.jsx";
import CreateUserPage from "./features/users/pages/admin/CreateUserPage.jsx";

import CourseModules from "./features/modules/pages/learner/CourseModules.jsx";
import ModulesPage from "./features/modules/pages/admin/ModulesPage.jsx";
import CreateModulePage from "./features/modules/pages/admin/CreateModulePage.jsx";
import EditModulePage from "./features/modules/pages/admin/EditModulePage.jsx";
import AuthGuard from "./components/guard/AuthGuard.jsx";
import {
  selectIsManager,
  selectSession,
} from "./features/auth/store/authSlice.js";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const session = useSelector(selectSession);
  const isManager = useSelector(selectIsManager);

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route element={<GuestLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route
        element={
          <AuthenticatedLayout
            sidebarOpen={sidebarOpen}
            onCloseSidebar={() => setSidebarOpen(false)}
            onOpenSidebar={() => setSidebarOpen(true)}
          />
        }
      >
        {/* public routes */}
        <Route
          path="/courses"
          element={<PublicCoursesPage></PublicCoursesPage>}
        />

        {/* auth layout */}
        <Route element={<AuthGuard />}>
          <Route path="/profile" element={<ProfilePage />} />

          {/* learner routes */}
          <Route element={<RoleGuard allowedRoles={["learner"]} />}>
            <Route path="/courses/:courseId" element={<CourseDetailsPage />} />
            <Route path="/enrollments/my" element={<MyEnrollmentsPage />} />
            <Route
              path="/courses/modules"
              element={<CourseModules></CourseModules>}
            />
          </Route>

          {/* admin and trainer routes */}
          <Route element={<RoleGuard allowedRoles={["admin", "trainer"]} />}>
            <Route path="/dashboard" element={<DashboardPage />} />
          </Route>
          <Route
            path="/manage"
            element={<RoleGuard allowedRoles={["admin", "trainer"]} />}
          >
            <Route path="courses" element={ <AdminCoursesPage/> } />
            <Route path="courses/new" element={ <CreateCoursePage/> } />
            <Route path="courses/:courseId" element={<AdminCourseDetailsPage />} />
            <Route path="courses/:courseId/edit" element={<EditCoursePage />} />
            <Route path="courses/:courseId/modules" element={<ModulesPage />} />
            <Route path="courses/:courseId/modules/new" element={<CreateModulePage />} />
            <Route path="courses/:courseId/modules/:moduleId/edit" element={<EditModulePage />} />
            <Route element={<RoleGuard allowedRoles={["admin"]} />}>
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="users/new" element={<CreateUserPage />} />
            </Route>
          </Route>
        </Route>
      </Route>
      <Route
        path="*"
        element={
          <Navigate
            to={
              session ? (isManager ? "/dashboard" : "/profile") : "/login"
            }
            replace
          />
        }
      />
    </Routes>
  );
}

export default App;
