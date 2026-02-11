import { useEffect, useState } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PrivateRoute from "./PrivateRoute";
import Admin from "./pages/Admin";
import Instructor from "./pages/Instructor";
import Analyst from "./pages/Analyst";
import CompleteProfile from "./pages/CompleteProfile";



const API = "http://localhost:5000/api";

function App() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const [skillLevel, setSkillLevel] = useState(null);

  useEffect(() => {
    if (!token || role !== "student") return;
    fetch(`${API}/enrollments/my`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => setSkillLevel(data?.skillLevel ?? null))
      .catch(() => setSkillLevel(null));
  }, [token, role]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("name");
    localStorage.removeItem("profileCompleted");
    navigate("/login");
  };

  return (
    <div className="bg-gray-50 min-h-screen">

      {/* NAVBAR */}
      <nav className="bg-white shadow-md px-10 py-4 flex justify-between items-center relative">
        <div className="flex gap-6 items-center">
          <h1 className="text-2xl font-bold text-indigo-600">LearnHub</h1>
          <Link to="/courses">Courses</Link>
        </div>

        {token && localStorage.getItem("name") && (
          <div className="absolute left-1/2 -translate-x-1/2 text-gray-700 font-medium">
            Welcome, {localStorage.getItem("name")}
          </div>
        )}

        <div className="flex gap-6 items-center">
          {token && role === "systemAdmin" && <Link to="/admin">Admin</Link>}
          {token && role === "student" && skillLevel != null && (
            <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-lg font-medium text-sm">
              Skill level: {skillLevel}/10
            </span>
          )}

          {!token ? (
            <>
              <Link to="/login">Login</Link>
              <Link
                to="/register"
                className="bg-indigo-600 text-white px-4 py-2 rounded"
              >
                Join Free
              </Link>
            </>
          ) : (
            <button
              onClick={logout}
              className="bg-red-500 text-white px-4 py-2 rounded"
            >
              Logout
            </button>
          )}
        </div>
      </nav>

      {/* ROUTES */}
     <Routes>
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route path="/complete-profile" element={<CompleteProfile/>}/>

  <Route path="/admin"
  element={
    <PrivateRoute role="systemAdmin">
      <Admin/>
    </PrivateRoute>
  }
/>
  <Route path="/instructor"
    element={
      <PrivateRoute role="instructor">
        <Instructor/>
      </PrivateRoute>
    }
  />
  <Route path="/analyst" element={<Analyst/>}/>


  <Route
    path="/courses"
    element={
      <PrivateRoute>
        <Courses />
      </PrivateRoute>
    }
  />
  <Route
    path="/courses/:id"
    element={
      <PrivateRoute>
        <CourseDetail />
      </PrivateRoute>
    }
  />

  <Route
    path="/"
    element={
      <PrivateRoute>
        <Courses />
      </PrivateRoute>
    }
  />
</Routes>


    </div>
  );
}

export default App;
