import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

const API = "http://localhost:5000/api";

// A(90+), B(80-89), C(70-79), D(60-69), E(50-59), F(0-49 = fail)
function marksToLetter(marks) {
  if (marks == null) return null;
  const m = Number(marks);
  if (m >= 90) return "A";
  if (m >= 80) return "B";
  if (m >= 70) return "C";
  if (m >= 60) return "D";
  if (m >= 50) return "E";
  return "F";
}

export default function CourseDetail() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [myEnrollment, setMyEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const isStudent = role === "student";

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    const fetches = [
      fetch(`${API}/courses/${id}`).then((r) => r.json()),
      fetch(`${API}/materials?course=${id}`).then((r) => r.json()),
    ];
    if (isStudent && token) {
      fetches.push(
        fetch(`${API}/enrollments/my`, { headers: { Authorization: `Bearer ${token}` } })
          .then((r) => r.json())
          .then((data) => {
            const arr = Array.isArray(data) ? data : (data?.enrollments || []);
            return arr.find((e) => (typeof e.course === "object" ? e.course?._id : e.course) === id) || null;
          })
          .catch(() => null)
      );
    }
    Promise.all(fetches)
      .then((results) => {
        setCourse(results[0]);
        setMaterials(Array.isArray(results[1]) ? results[1] : []);
        setMyEnrollment(results[2] ?? null);
      })
      .catch(() => {
        setCourse(null);
        setMaterials([]);
        setMyEnrollment(null);
      })
      .finally(() => setLoading(false));
  }, [id, isStudent, token]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-10 py-16">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!course || course.msg === "Not found") {
    return (
      <div className="max-w-4xl mx-auto px-10 py-16">
        <p className="text-gray-500">Course not found.</p>
        <Link to="/courses" className="text-indigo-600 hover:underline mt-2 inline-block">
          ← Back to courses
        </Link>
      </div>
    );
  }

  const skillLabels = {
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
  };

  return (
    <div className="max-w-4xl mx-auto px-10 py-16">
      <Link
        to="/courses"
        className="text-indigo-600 hover:underline mb-6 inline-block"
      >
        ← Back to courses
      </Link>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="h-48 bg-gradient-to-r from-indigo-400 to-purple-500" />
        <div className="p-8">
          <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
          {isStudent && myEnrollment && (
            <div className="mb-6 inline-block bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2">
              <p className="text-sm text-emerald-700">
                <span className="font-semibold">Your grade:</span>{" "}
                {myEnrollment.grade != null ? (
                  <>
                    {marksToLetter(myEnrollment.grade)}
                    {marksToLetter(myEnrollment.grade) === "F" && " (Fail)"}
                    {" "}
                    <span className="text-emerald-600">
                      ({myEnrollment.grade}%)
                    </span>
                    {myEnrollment.gradedAt && (
                      <span className="block text-xs text-emerald-600 mt-1">
                        Evaluated: {new Date(myEnrollment.gradedAt).toLocaleDateString()}
                      </span>
                    )}
                  </>
                ) : (
                  "Not yet graded"
                )}
              </p>
            </div>
          )}
          {course.description && (
            <p className="text-gray-600 mb-6 leading-relaxed">{course.description}</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500">Skill level</p>
              <p className="font-semibold">
                {skillLabels[course.skillLevel] || course.skillLevel || "—"}
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500">Duration</p>
              <p className="font-semibold">
                {course.durationWeeks ? `${course.durationWeeks} weeks` : "—"}
              </p>
            </div>
            {course.university && (
              <div className="bg-gray-50 rounded-lg p-4 sm:col-span-2">
                <p className="text-sm text-gray-500">Partner university</p>
                <p className="font-semibold">{course.university.name || "—"}</p>
                {(course.university.country || course.university.website) && (
                  <p className="text-sm text-gray-600 mt-1">
                    {course.university.country}
                    {course.university.website && (
                      <> · <a href={course.university.website} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">{course.university.website}</a></>
                    )}
                  </p>
                )}
              </div>
            )}
            {course.textbook?.bookName && (
              <div className="bg-gray-50 rounded-lg p-4 sm:col-span-2">
                <p className="text-sm text-gray-500">Reference textbook</p>
                <p className="font-semibold">{course.textbook.bookName}</p>
              </div>
            )}
            {course.program && (
              <div className="bg-gray-50 rounded-lg p-4 sm:col-span-2">
                <p className="text-sm text-gray-500">Program</p>
                <p className="font-semibold">{course.program.name || "—"}</p>
                {course.program.type && (
                  <p className="text-sm text-gray-600 mt-1">Type: {course.program.type}</p>
                )}
                {course.program.description && (
                  <p className="text-sm text-gray-600 mt-1">{course.program.description}</p>
                )}
              </div>
            )}
          </div>

          {Array.isArray(course.instructors) && course.instructors.length > 0 && (
            <div className="mb-6">
              <p className="text-sm text-gray-500 mb-2">Instructors</p>
              <p className="font-medium">
                {course.instructors.map((i) => i.name).join(", ")}
              </p>
              {course.instructors.some((i) => i.email) && (
                <p className="text-sm text-gray-600 mt-1">
                  {course.instructors.filter((i) => i.email).map((i) => i.email).join(", ")}
                </p>
              )}
            </div>
          )}

          {course.topic && (
            <div className="mb-8">
              <p className="text-sm text-gray-500 mb-2">Topic</p>
              <span className="inline-block bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-medium">
                {course.topic.name}
              </span>
              {course.topic.description && (
                <p className="text-sm text-gray-600 mt-2">{course.topic.description}</p>
              )}
            </div>
          )}

          <div className="border-t pt-8">
            <h2 className="text-xl font-bold mb-4">Materials / Resources</h2>
            {materials.length === 0 ? (
              <p className="text-gray-500">No materials yet.</p>
            ) : (
              <ul className="space-y-3">
                {materials.map((m) => (
                  <li key={m._id} className="flex items-center justify-between py-3 border-b last:border-0">
                    <a
                      href={m.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:underline font-medium"
                    >
                      {m.title}
                    </a>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      {m.fileType}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
