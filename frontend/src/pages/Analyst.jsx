import { useEffect, useMemo, useState } from "react";

const API = "http://localhost:5000/api";

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg text-sm font-medium border ${
        active ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
      }`}
    >
      {children}
    </button>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-white rounded-xl shadow p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-3xl font-bold mt-2">{value ?? "—"}</p>
    </div>
  );
}

export default function Analyst() {
  const token = localStorage.getItem("token");
  const [tab, setTab] = useState("overview");

  const [overview, setOverview] = useState(null);
  const [coursesPerUniversity, setCoursesPerUniversity] = useState([]);
  const [coursesPerInstructor, setCoursesPerInstructor] = useState([]);
  const [studentsPerCourse, setStudentsPerCourse] = useState([]);
  const [completionStats, setCompletionStats] = useState([]);
  const [studentsByCountry, setStudentsByCountry] = useState([]);
  const [studentsByDepartment, setStudentsByDepartment] = useState([]);
  const [topCourses, setTopCourses] = useState([]);
  const [enrollmentsOverTime, setEnrollmentsOverTime] = useState([]);
  const [avgGradePerCourse, setAvgGradePerCourse] = useState([]);
  const [gradeDistribution, setGradeDistribution] = useState([]);
  const [coursesPerTextbook, setCoursesPerTextbook] = useState([]);
  const [materialsPerCourse, setMaterialsPerCourse] = useState([]);
  const [materialsByFileType, setMaterialsByFileType] = useState([]);

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  useEffect(() => {
    if (!token) return;
    fetch(`${API}/analytics/overview`, { headers })
      .then((r) => r.json())
      .then(setOverview)
      .catch(() => setOverview(null));

    fetch(`${API}/analytics/completion-stats`, { headers })
      .then((r) => r.json())
      .then((d) => setCompletionStats(Array.isArray(d) ? d : []))
      .catch(() => setCompletionStats([]));

    fetch(`${API}/analytics/courses-per-university`, { headers })
      .then((r) => r.json())
      .then((d) => setCoursesPerUniversity(Array.isArray(d) ? d : []))
      .catch(() => setCoursesPerUniversity([]));

    fetch(`${API}/analytics/courses-per-instructor`, { headers })
      .then((r) => r.json())
      .then((d) => setCoursesPerInstructor(Array.isArray(d) ? d : []))
      .catch(() => setCoursesPerInstructor([]));

    fetch(`${API}/analytics/students-per-course`, { headers })
      .then((r) => r.json())
      .then((d) => setStudentsPerCourse(Array.isArray(d) ? d : []))
      .catch(() => setStudentsPerCourse([]));

    fetch(`${API}/analytics/students-by-country`, { headers })
      .then((r) => r.json())
      .then((d) => setStudentsByCountry(Array.isArray(d) ? d : []))
      .catch(() => setStudentsByCountry([]));

    fetch(`${API}/analytics/students-by-department`, { headers })
      .then((r) => r.json())
      .then((d) => setStudentsByDepartment(Array.isArray(d) ? d : []))
      .catch(() => setStudentsByDepartment([]));

    fetch(`${API}/analytics/top-courses-by-enrollments`, { headers })
      .then((r) => r.json())
      .then((d) => setTopCourses(Array.isArray(d) ? d : []))
      .catch(() => setTopCourses([]));

    fetch(`${API}/analytics/enrollments-over-time`, { headers })
      .then((r) => r.json())
      .then((d) => setEnrollmentsOverTime(Array.isArray(d) ? d : []))
      .catch(() => setEnrollmentsOverTime([]));

    fetch(`${API}/analytics/avg-grade-per-course`, { headers })
      .then((r) => r.json())
      .then((d) => setAvgGradePerCourse(Array.isArray(d) ? d : []))
      .catch(() => setAvgGradePerCourse([]));

    fetch(`${API}/analytics/grade-distribution`, { headers })
      .then((r) => r.json())
      .then((d) => setGradeDistribution(Array.isArray(d) ? d : []))
      .catch(() => setGradeDistribution([]));

    fetch(`${API}/analytics/courses-per-textbook`, { headers })
      .then((r) => r.json())
      .then((d) => setCoursesPerTextbook(Array.isArray(d) ? d : []))
      .catch(() => setCoursesPerTextbook([]));

    fetch(`${API}/analytics/materials-per-course`, { headers })
      .then((r) => r.json())
      .then((d) => setMaterialsPerCourse(Array.isArray(d) ? d : []))
      .catch(() => setMaterialsPerCourse([]));

    fetch(`${API}/analytics/materials-by-file-type`, { headers })
      .then((r) => r.json())
      .then((d) => setMaterialsByFileType(Array.isArray(d) ? d : []))
      .catch(() => setMaterialsByFileType([]));
  }, [token, headers]);

  const completionMap = useMemo(() => {
    const m = {};
    completionStats.forEach((x) => {
      m[x._id] = x.count;
    });
    return m;
  }, [completionStats]);

  return (
    <div className="p-10 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">Analyst Dashboard</h1>
      <p className="text-gray-600 mb-6">Overview counts and drill-down tables.</p>

      <div className="flex flex-wrap gap-2 mb-8">
        <TabButton active={tab === "overview"} onClick={() => setTab("overview")}>
          Overview
        </TabButton>
        <TabButton active={tab === "universities"} onClick={() => setTab("universities")}>
          Universities
        </TabButton>
        <TabButton active={tab === "instructors"} onClick={() => setTab("instructors")}>
          Instructors
        </TabButton>
        <TabButton active={tab === "courses"} onClick={() => setTab("courses")}>
          Courses & Enrollments
        </TabButton>
        <TabButton active={tab === "students"} onClick={() => setTab("students")}>
          Students
        </TabButton>
        <TabButton active={tab === "top"} onClick={() => setTab("top")}>
          Top
        </TabButton>
        <TabButton active={tab === "performance"} onClick={() => setTab("performance")}>
          Performance
        </TabButton>
        <TabButton active={tab === "trends"} onClick={() => setTab("trends")}>
          Trends
        </TabButton>
        <TabButton active={tab === "textbooks"} onClick={() => setTab("textbooks")}>
          Textbooks & Materials
        </TabButton>
      </div>

      {tab === "overview" && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-5">
            <StatCard label="Students" value={overview?.students} />
            <StatCard label="Instructors" value={overview?.instructors} />
            <StatCard label="Courses" value={overview?.courses} />
            <StatCard label="Universities" value={overview?.universities} />
            <StatCard label="Textbooks" value={overview?.textbooks} />
            <StatCard label="Materials" value={overview?.materials} />
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-bold mb-4">Enrollment status</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <StatCard label="Active" value={completionMap.active ?? 0} />
              <StatCard label="Completed" value={completionMap.completed ?? 0} />
              <StatCard label="Dropped" value={completionMap.dropped ?? 0} />
            </div>
          </div>
        </div>
      )}

      {tab === "universities" && (
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-xl font-bold mb-4">Courses per university</h2>
          {coursesPerUniversity.length === 0 ? (
            <p className="text-gray-500">No data.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600">
                    <th className="py-2 pr-4">University</th>
                    <th className="py-2 pr-4">Country</th>
                    <th className="py-2">Courses</th>
                  </tr>
                </thead>
                <tbody>
                  {coursesPerUniversity.map((u) => (
                    <tr key={u.universityId || u.universityName} className="border-t">
                      <td className="py-2 pr-4">{u.universityName || "—"}</td>
                      <td className="py-2 pr-4">{u.country || "—"}</td>
                      <td className="py-2 font-semibold">{u.courses}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "instructors" && (
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-xl font-bold mb-4">Courses per instructor</h2>
          {coursesPerInstructor.length === 0 ? (
            <p className="text-gray-500">No data.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600">
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2">Courses</th>
                  </tr>
                </thead>
                <tbody>
                  {coursesPerInstructor.map((i) => (
                    <tr key={i.instructorId || i.email} className="border-t">
                      <td className="py-2 pr-4">{i.name || "—"}</td>
                      <td className="py-2 pr-4">{i.email || "—"}</td>
                      <td className="py-2 font-semibold">{i.courses}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "courses" && (
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-xl font-bold mb-4">Students per course</h2>
          {studentsPerCourse.length === 0 ? (
            <p className="text-gray-500">No data.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600">
                    <th className="py-2 pr-4">Course</th>
                    <th className="py-2">Students</th>
                  </tr>
                </thead>
                <tbody>
                  {studentsPerCourse.map((c) => (
                    <tr key={c.courseId || c.title} className="border-t">
                      <td className="py-2 pr-4">{c.title || "—"}</td>
                      <td className="py-2 font-semibold">{c.students}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "students" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-bold mb-4">Students by country</h2>
            {studentsByCountry.length === 0 ? (
              <p className="text-gray-500">No data.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-600">
                      <th className="py-2 pr-4">Country</th>
                      <th className="py-2">Students</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentsByCountry.map((c) => (
                      <tr key={c.country} className="border-t">
                        <td className="py-2 pr-4">{c.country}</td>
                        <td className="py-2 font-semibold">{c.students}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-bold mb-4">Students by department</h2>
            {studentsByDepartment.length === 0 ? (
              <p className="text-gray-500">No data.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-600">
                      <th className="py-2 pr-4">Department</th>
                      <th className="py-2">Students</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentsByDepartment.map((d) => (
                      <tr key={d.department} className="border-t">
                        <td className="py-2 pr-4">{d.department}</td>
                        <td className="py-2 font-semibold">{d.students}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "top" && (
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-xl font-bold mb-4">Top courses by enrollments</h2>
          {topCourses.length === 0 ? (
            <p className="text-gray-500">No data.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600">
                    <th className="py-2 pr-4">Course</th>
                    <th className="py-2">Students</th>
                  </tr>
                </thead>
                <tbody>
                  {topCourses.map((c) => (
                    <tr key={c.courseId || c.title} className="border-t">
                      <td className="py-2 pr-4">{c.title || "—"}</td>
                      <td className="py-2 font-semibold">{c.students}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "performance" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-bold mb-4">Average grade per course</h2>
            <p className="text-sm text-gray-500 mb-3">Only includes enrollments where a grade was assigned.</p>
            {avgGradePerCourse.length === 0 ? (
              <p className="text-gray-500">No graded enrollments yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-600">
                      <th className="py-2 pr-4">Course</th>
                      <th className="py-2 pr-4">Avg grade</th>
                      <th className="py-2">Graded</th>
                    </tr>
                  </thead>
                  <tbody>
                    {avgGradePerCourse.map((c) => (
                      <tr key={c.courseId || c.title} className="border-t">
                        <td className="py-2 pr-4">{c.title || "—"}</td>
                        <td className="py-2 pr-4 font-semibold">{c.avgGrade}</td>
                        <td className="py-2">{c.gradedCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-bold mb-4">Grade distribution</h2>
            {gradeDistribution.length === 0 ? (
              <p className="text-gray-500">No graded enrollments yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-600">
                      <th className="py-2 pr-4">Bucket</th>
                      <th className="py-2">Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {gradeDistribution.map((b) => (
                      <tr key={String(b.bucket)} className="border-t">
                        <td className="py-2 pr-4">
                          {typeof b.bucket === "number"
                            ? b.bucket === 0
                              ? "0–49"
                              : b.bucket === 50
                              ? "50–59"
                              : b.bucket === 60
                              ? "60–69"
                              : b.bucket === 70
                              ? "70–79"
                              : b.bucket === 80
                              ? "80–89"
                              : b.bucket === 90
                              ? "90–100"
                              : String(b.bucket)
                            : String(b.bucket)}
                        </td>
                        <td className="py-2 font-semibold">{b.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "textbooks" && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-bold mb-4">Courses per textbook</h2>
            {coursesPerTextbook.length === 0 ? (
              <p className="text-gray-500">No data.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-600">
                      <th className="py-2 pr-4">Textbook</th>
                      <th className="py-2">Courses</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coursesPerTextbook.map((t) => (
                      <tr key={t.textbookId || t.bookName} className="border-t">
                        <td className="py-2 pr-4">{t.bookName || "—"}</td>
                        <td className="py-2 font-semibold">{t.courses}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-xl font-bold mb-4">Materials per course</h2>
              {materialsPerCourse.length === 0 ? (
                <p className="text-gray-500">No data.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-600">
                        <th className="py-2 pr-4">Course</th>
                        <th className="py-2">Materials</th>
                      </tr>
                    </thead>
                    <tbody>
                      {materialsPerCourse.map((c) => (
                        <tr key={c.courseId || c.title} className="border-t">
                          <td className="py-2 pr-4">{c.title || "—"}</td>
                          <td className="py-2 font-semibold">{c.materials}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-xl font-bold mb-4">Materials by file type</h2>
              {materialsByFileType.length === 0 ? (
                <p className="text-gray-500">No data.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-600">
                        <th className="py-2 pr-4">File type</th>
                        <th className="py-2">Count</th>
                      </tr>
                    </thead>
                    <tbody>
                      {materialsByFileType.map((m) => (
                        <tr key={m.fileType} className="border-t">
                          <td className="py-2 pr-4">{m.fileType || "—"}</td>
                          <td className="py-2 font-semibold">{m.count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === "trends" && (
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-xl font-bold mb-4">Enrollments over time (daily)</h2>
          {enrollmentsOverTime.length === 0 ? (
            <p className="text-gray-500">No data.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600">
                    <th className="py-2 pr-4">Date</th>
                    <th className="py-2">Enrollments</th>
                  </tr>
                </thead>
                <tbody>
                  {enrollmentsOverTime.map((d) => (
                    <tr key={d.date} className="border-t">
                      <td className="py-2 pr-4">{d.date}</td>
                      <td className="py-2 font-semibold">{d.enrollments}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
