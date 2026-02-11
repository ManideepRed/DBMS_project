import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = "http://localhost:5000/api";

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [myEnrollments, setMyEnrollments] = useState([]);
  const [enrollingId, setEnrollingId] = useState(null);

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const isStudent = role === "student";

  const enrolledCourseIds = myEnrollments.map((e) =>
    typeof e.course === "object" ? e.course?._id : e.course
  );

  useEffect(() => {
    fetch(`${API}/courses`)
      .then((r) => r.json())
      .then(setCourses);
  }, []);

  const fetchMyEnrollments = () => {
    if (!token || !isStudent) return;
    fetch(`${API}/enrollments/my`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setMyEnrollments(Array.isArray(data) ? data : (data?.enrollments || []));
      })
      .catch(() => setMyEnrollments([]));
  };

  useEffect(() => {
    fetchMyEnrollments();
  }, [token, isStudent]);

  const handleEnroll = async (courseId) => {
    if (!token || !isStudent) return;
    setEnrollingId(courseId);
    try {
      const res = await fetch(`${API}/enrollments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ courseId }),
      });
      if (res.ok) fetchMyEnrollments();
    } finally {
      setEnrollingId(null);
    }
  };

  const isEnrolled = (courseId) =>
    enrolledCourseIds.some((id) => id?.toString() === courseId?.toString());

  return (
    <div className="max-w-7xl mx-auto px-10 py-16">

      {isStudent && myEnrollments.length > 0 && (
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-6">My Enrolled Courses</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {myEnrollments.map((e) => {
              const c = typeof e.course === "object" ? e.course : { _id: e.course, title: "Course", description: "" };
              return (
                <Link
                  key={e._id}
                  to={`/courses/${c?._id}`}
                  className="bg-white rounded-xl shadow hover:shadow-2xl transition overflow-hidden block"
                >
                  <div className="h-40 bg-gradient-to-r from-emerald-400 to-teal-400"></div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2">{c?.title}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-2">{c?.description}</p>
                    <span className="inline-block bg-emerald-100 text-emerald-800 px-5 py-2 rounded-lg font-medium">
                      Enrolled · View details & materials →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <h2 className="text-3xl font-bold mb-10">Popular Courses</h2>

      <div className="grid md:grid-cols-3 gap-8">
        {courses.map((c) => {
          const enrolled = isEnrolled(c._id);
          return (
            <div
              key={c._id}
              className="bg-white rounded-xl shadow hover:shadow-2xl transition overflow-hidden"
            >
              <Link to={`/courses/${c._id}`} className="block">
                <div className="h-40 bg-gradient-to-r from-indigo-400 to-purple-400"></div>
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-2">{c.title}</h3>
                  <p className="text-gray-600 mb-4 line-clamp-2">{c.description}</p>
                </div>
              </Link>
              <div className="px-6 pb-6">
                {isStudent ? (
                  enrolled ? (
                    <Link
                      to={`/courses/${c._id}`}
                      className="inline-block bg-emerald-100 text-emerald-800 px-5 py-2 rounded-lg font-medium hover:bg-emerald-200"
                    >
                      Enrolled · View details & materials →
                    </Link>
                  ) : (
                    <button
                      className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                      onClick={() => handleEnroll(c._id)}
                      disabled={enrollingId === c._id}
                    >
                      {enrollingId === c._id ? "Enrolling…" : "Enroll Now"}
                    </button>
                  )
                ) : (
                  <Link
                    to={`/courses/${c._id}`}
                    className="inline-block text-indigo-600 hover:underline font-medium"
                  >
                    View details →
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
