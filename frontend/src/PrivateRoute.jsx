import { Navigate, useLocation } from "react-router-dom";

export default function PrivateRoute({ children, role }) {
  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("role");
  const profileCompleted = localStorage.getItem("profileCompleted") === "true";
  const location = useLocation();

  if (!token) return <Navigate to="/login" />;

  // Student/instructor must complete profile before accessing protected content
  if ((userRole === "student" || userRole === "instructor") && !profileCompleted) {
    return <Navigate to="/complete-profile" state={{ from: location }} replace />;
  }

  if (role && role !== userRole) return <Navigate to="/" />;

  return children;
}
