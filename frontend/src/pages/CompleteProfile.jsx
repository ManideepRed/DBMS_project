import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function CompleteProfile() {
  const role = localStorage.getItem("role");
  const token = localStorage.getItem("token");
  const profileCompleted = localStorage.getItem("profileCompleted") === "true";
  const navigate = useNavigate();
  const [form, setForm] = useState({});

  useEffect(() => {
    if (!token) navigate("/login", { replace: true });
    else if (profileCompleted) navigate("/", { replace: true });
  }, [token, profileCompleted, navigate]);

  if (!token || profileCompleted) return null;

  const save = async () => {
    const res = await fetch(
      "http://localhost:5000/api/auth/complete-profile",
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      }
    );

    if (res.ok) {
      localStorage.setItem("profileCompleted", "true");
      navigate("/");
    }
  };

  return (
    <div className="p-10 max-w-md mx-auto">

      <h1 className="text-2xl font-bold mb-4">
        Complete Profile
      </h1>

      {/* STUDENT FIELDS */}
      {role==="student" && (
        <>
          <input
            placeholder="DOB"
            className="border p-2 w-full mb-2"
            onChange={e=>setForm({...form,dob:e.target.value})}
          />

          <input
            placeholder="Country"
            className="border p-2 w-full mb-2"
            onChange={e=>setForm({...form,country:e.target.value})}
          />

          <input
            placeholder="Contact"
            className="border p-2 w-full mb-2"
            onChange={e=>setForm({...form,contact:e.target.value})}
          />
        </>
      )}

      {/* INSTRUCTOR FIELDS */}
      {role==="instructor" && (
        <>
          <input
            placeholder="Country"
            className="border p-2 w-full mb-2"
            onChange={e=>setForm({...form,country:e.target.value})}
          />

          <input
            placeholder="Department"
            className="border p-2 w-full mb-2"
            onChange={e=>setForm({...form,department:e.target.value})}
          />

          <input
            placeholder="Contact"
            className="border p-2 w-full mb-2"
            onChange={e=>setForm({...form,contact:e.target.value})}
          />
        </>
      )}

      <button
        onClick={save}
        className="bg-indigo-600 text-white px-4 py-2 rounded"
      >
        Save
      </button>

    </div>
  );
}
