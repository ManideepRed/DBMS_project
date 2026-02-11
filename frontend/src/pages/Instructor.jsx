import { useEffect, useState } from "react";

const API = "http://localhost:5000/api";

const FILE_TYPES = ["pdf", "video", "document", "slides", "other"];

// A(90+), B(80-89), C(70-79), D(60-69), E(50-59), F(0-49 = fail)
function marksToLetter(marks) {
  if (marks == null || marks === "") return null;
  const m = Number(marks);
  if (m >= 90) return "A";
  if (m >= 80) return "B";
  if (m >= 70) return "C";
  if (m >= 60) return "D";
  if (m >= 50) return "E";
  return "F";
}

export default function Instructor() {
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [materials, setMaterials] = useState({}); // { courseId: [...materials] }
  const [gradeDraft, setGradeDraft] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [materialForm, setMaterialForm] = useState({}); // { courseId: { title, link, fileType } }
  const [editingMaterial, setEditingMaterial] = useState(null); // { id, title, link, fileType }
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetch(`${API}/courses/instructor/mine`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then(setCourses)
      .catch(() => setCourses([]));
  }, []);

  const fetchEnrollments = () => {
    fetch(`${API}/enrollments/instructor/mine`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setEnrollments(list);
        const draft = {};
        list.forEach((e) => {
          draft[e._id] = e.grade ?? "";
        });
        setGradeDraft(draft);
      })
      .catch(() => setEnrollments([]));
  };

  useEffect(() => {
    if (!token) return;
    fetchEnrollments();
  }, [token]);

  const enrollmentsForCourse = (courseId) =>
    enrollments.filter((e) => (typeof e.course === "object" ? e.course?._id : e.course) === courseId);

  const fetchMaterials = (courseId) => {
    fetch(`${API}/materials?course=${courseId}`)
      .then((r) => r.json())
      .then((list) => {
        setMaterials((m) => ({ ...m, [courseId]: Array.isArray(list) ? list : [] }));
      })
      .catch(() => setMaterials((m) => ({ ...m, [courseId]: [] })));
  };

  const addMaterial = async (e, courseId) => {
    e.preventDefault();
    const form = materialForm[courseId] || {};
    if (!form.title || !form.link || !form.fileType) {
      alert("Title, link, and file type are required.");
      return;
    }
    const res = await fetch(`${API}/materials`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        course: courseId,
        title: form.title,
        link: form.link,
        fileType: form.fileType,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMaterialForm((f) => ({ ...f, [courseId]: {} }));
      fetchMaterials(courseId);
    } else {
      alert(data?.msg || "Failed to add material");
    }
  };

  const updateMaterial = async () => {
    if (!editingMaterial) return;
    const courseId =
      typeof editingMaterial.course === "object"
        ? editingMaterial.course?._id
        : editingMaterial.course;
    const res = await fetch(`${API}/materials/${editingMaterial.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: editingMaterial.title,
        link: editingMaterial.link,
        fileType: editingMaterial.fileType,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setEditingMaterial(null);
      if (courseId) fetchMaterials(courseId);
    } else {
      alert(data?.msg || "Failed to update material");
    }
  };

  const deleteMaterial = async (materialId, courseId) => {
    if (!window.confirm("Delete this material?")) return;
    const res = await fetch(`${API}/materials/${materialId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) fetchMaterials(courseId);
    else {
      const data = await res.json();
      alert(data?.msg || "Failed to delete");
    }
  };

  const saveGrade = async (enrollmentId) => {
    setSavingId(enrollmentId);
    try {
      const value = gradeDraft[enrollmentId];
      const grade = value === "" || value === null || value === undefined ? null : Number(value);
      const res = await fetch(`${API}/enrollments/${enrollmentId}/grade`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ grade }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data?.msg || data?.error || "Failed to save grade");
        return;
      }
      setEnrollments((prev) => prev.map((e) => (e._id === enrollmentId ? data : e)));
      setGradeDraft((d) => ({ ...d, [enrollmentId]: data.grade ?? "" }));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="p-10 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Instructor Dashboard</h1>
      <p className="text-gray-600 mb-6">
        Courses are created by admins and assigned to you. You cannot add new courses.
      </p>

      <h2 className="text-xl font-bold mb-4">My Courses</h2>
      {courses.length === 0 ? (
        <p className="text-gray-500">No courses assigned to you yet.</p>
      ) : (
        courses.map((c) => (
          <div key={c._id} className="bg-white p-4 rounded shadow mb-3">
            <h3 className="font-bold">{c.title}</h3>
            <p className="text-gray-600">{c.description}</p>
            {c.university?.name && (
              <p className="text-sm text-gray-500 mt-2">Partner: {c.university.name}</p>
            )}

            {/* Materials (resources) */}
            <div className="mt-4 border-t pt-4">
              <h4 className="font-semibold mb-2">Materials / Resources</h4>
              <button
                type="button"
                onClick={() => fetchMaterials(c._id)}
                className="text-sm text-indigo-600 hover:underline mb-2"
              >
                {materials[c._id] ? "Refresh" : "Load"} materials
              </button>
              {materials[c._id] && (
                <>
                  <ul className="space-y-2 mb-4">
                    {materials[c._id].map((m) => (
                      <li key={m._id} className="flex items-center justify-between py-2 border-b">
                        {editingMaterial?.id === m._id ? (
                          <div className="flex gap-2 flex-wrap items-center flex-1">
                            <input
                              className="border rounded px-2 py-1 text-sm flex-1 min-w-[120px]"
                              value={editingMaterial.title}
                              onChange={(ev) =>
                                setEditingMaterial((e) => ({ ...e, title: ev.target.value }))
                              }
                              placeholder="Title"
                            />
                            <input
                              className="border rounded px-2 py-1 text-sm flex-1 min-w-[120px]"
                              value={editingMaterial.link}
                              onChange={(ev) =>
                                setEditingMaterial((e) => ({ ...e, link: ev.target.value }))
                              }
                              placeholder="Link"
                            />
                            <select
                              className="border rounded px-2 py-1 text-sm"
                              value={editingMaterial.fileType}
                              onChange={(ev) =>
                                setEditingMaterial((e) => ({ ...e, fileType: ev.target.value }))
                              }
                            >
                              {FILE_TYPES.map((ft) => (
                                <option key={ft} value={ft}>{ft}</option>
                              ))}
                            </select>
                            <button
                              onClick={updateMaterial}
                              className="bg-green-600 text-white px-2 py-1 rounded text-sm"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingMaterial(null)}
                              className="bg-gray-400 text-white px-2 py-1 rounded text-sm"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <div>
                              <a
                                href={m.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-indigo-600 hover:underline"
                              >
                                {m.title}
                              </a>
                              <span className="text-xs text-gray-500 ml-2">({m.fileType})</span>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() =>
                                  setEditingMaterial({
                                    id: m._id,
                                    title: m.title,
                                    link: m.link,
                                    fileType: m.fileType,
                                    course: m.course,
                                  })
                                }
                                className="text-amber-600 text-sm hover:underline"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deleteMaterial(m._id, c._id)}
                                className="text-red-600 text-sm hover:underline"
                              >
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </li>
                    ))}
                    {materials[c._id].length === 0 && (
                      <li className="text-sm text-gray-500">No materials yet.</li>
                    )}
                  </ul>
                  <form
                    onSubmit={(e) => addMaterial(e, c._id)}
                    className="flex flex-wrap gap-2 items-end"
                  >
                    <input
                      className="border rounded px-2 py-1 text-sm"
                      placeholder="Title"
                      value={materialForm[c._id]?.title || ""}
                      onChange={(ev) =>
                        setMaterialForm((f) => ({
                          ...f,
                          [c._id]: { ...(f[c._id] || {}), title: ev.target.value },
                        }))
                      }
                      required
                    />
                    <input
                      className="border rounded px-2 py-1 text-sm flex-1 min-w-[180px]"
                      placeholder="Link"
                      value={materialForm[c._id]?.link || ""}
                      onChange={(ev) =>
                        setMaterialForm((f) => ({
                          ...f,
                          [c._id]: { ...(f[c._id] || {}), link: ev.target.value },
                        }))
                      }
                      required
                    />
                    <select
                      className="border rounded px-2 py-1 text-sm"
                      value={materialForm[c._id]?.fileType || ""}
                      onChange={(ev) =>
                        setMaterialForm((f) => ({
                          ...f,
                          [c._id]: { ...(f[c._id] || {}), fileType: ev.target.value },
                        }))
                      }
                      required
                    >
                      <option value="">Type</option>
                      {FILE_TYPES.map((ft) => (
                        <option key={ft} value={ft}>{ft}</option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="bg-indigo-600 text-white px-3 py-1 rounded text-sm"
                    >
                      Add Material
                    </button>
                  </form>
                </>
              )}
            </div>

            <div className="mt-4">
              <h4 className="font-semibold mb-2">Enrolled Students</h4>
              {enrollmentsForCourse(c._id).length === 0 ? (
                <p className="text-sm text-gray-500">No students enrolled yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-600">
                        <th className="py-2 pr-4">Name</th>
                        <th className="py-2 pr-4">Email</th>
                        <th className="py-2 pr-4">Country</th>
                        <th className="py-2 pr-4">Contact</th>
                        <th className="py-2 pr-4">Skill</th>
                        <th className="py-2 pr-4">Grade</th>
                        <th className="py-2">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {enrollmentsForCourse(c._id).map((e) => (
                        <tr key={e._id} className="border-t">
                          <td className="py-2 pr-4">{e.student?.name || "—"}</td>
                          <td className="py-2 pr-4">{e.student?.email || "—"}</td>
                          <td className="py-2 pr-4">{e.student?.country || "—"}</td>
                          <td className="py-2 pr-4">{e.student?.contact || "—"}</td>
                          <td className="py-2 pr-4">
                            {e.skillLevel != null ? (
                              <span className="font-medium">{e.skillLevel}/10</span>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="py-2 pr-4">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              className="border rounded px-2 py-1 w-24"
                              value={gradeDraft[e._id] ?? ""}
                              onChange={(ev) =>
                                setGradeDraft((d) => ({ ...d, [e._id]: ev.target.value }))
                              }
                              placeholder="—"
                            />
                            {(e.grade != null || (gradeDraft[e._id] !== "" && gradeDraft[e._id] != null)) && (
                              <p className="text-xs text-gray-500 mt-1">
                                Letter: {marksToLetter(e.grade ?? gradeDraft[e._id])}
                                {marksToLetter(e.grade ?? gradeDraft[e._id]) === "F" && " (Fail)"}
                                {e.gradedAt && ` · ${new Date(e.gradedAt).toLocaleDateString()}`}
                              </p>
                            )}
                          </td>
                          <td className="py-2">
                            <button
                              onClick={() => saveGrade(e._id)}
                              disabled={savingId === e._id}
                              className="bg-indigo-600 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
                            >
                              {savingId === e._id ? "Saving..." : "Save"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
