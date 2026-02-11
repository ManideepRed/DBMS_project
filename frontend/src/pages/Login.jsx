import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login(){
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const navigate = useNavigate();

const login = async () => {
  const res = await fetch(
    "http://localhost:5000/api/auth/login",
    {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({email,password})
    }
  );

  const data = await res.json();
  console.log("LOGIN RESPONSE:", data);

  if (!data.token) return;

  // Always store token and role so user is logged in (needed for complete-profile and protected routes)
  localStorage.setItem("token", data.token);
  localStorage.setItem("role", data.role);
  localStorage.setItem("name", data.name || "");
  localStorage.setItem("profileCompleted", data.profileCompleted ? "true" : "false");

  // First-time users must complete profile before accessing the app
  if (!data.profileCompleted && (data.role === "student" || data.role === "instructor")) {
    navigate("/complete-profile");
    return;
  }

  // Redirect by role
  if (data.role === "systemAdmin")
    navigate("/admin");
  else if (data.role === "instructor")
    navigate("/instructor");
  else if (data.role === "dataAnalyst")
    navigate("/analyst");
  else
    navigate("/courses");
};


  return (
    <div className="flex justify-center items-center h-screen">

      <div className="bg-white p-8 rounded-xl shadow w-96">
        <h2 className="text-2xl font-bold mb-6">
          Login
        </h2>

        <input placeholder="Email"
          className="border p-3 w-full mb-3 rounded"
          onChange={e=>setEmail(e.target.value)} />

        <input type="password"
          placeholder="Password"
          className="border p-3 w-full mb-4 rounded"
          onChange={e=>setPassword(e.target.value)} />

        <button onClick={login}
          className="bg-indigo-600 text-white w-full py-3 rounded">
          Login
        </button>

      </div>
    </div>
  );
}
