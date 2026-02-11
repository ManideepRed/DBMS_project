import { useEffect, useState } from "react";

const API = "http://localhost:5000/api";

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [textbooks, setTextbooks] = useState([]);
  const [topics, setTopics] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [editingCourse, setEditingCourse] = useState(null); // full course object
  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
    skillLevel: "beginner",
    durationWeeks: "",
    instructors: [],
    university: "",
    textbook: "",
    topic: "",
    program: "",
  });
  const [newUniversity, setNewUniversity] = useState({ name: "", country: "", website: "" });
  const [newTextbook, setNewTextbook] = useState({ bookName: "" });
  const [newTopic, setNewTopic] = useState({ name: "", description: "" });
  const [newProgram, setNewProgram] = useState({ name: "", type: "", description: "" });
  const token = localStorage.getItem("token");

  const fetchUsers = () => {
    fetch(`${API}/admin/users`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then(setUsers);
  };

  const fetchUniversities = () => {
    fetch(`${API}/admin/universities`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then(setUniversities);
  };

  const fetchTextbooks = () => {
    fetch(`${API}/admin/textbooks`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then(setTextbooks);
  };

  const fetchTopics = () => {
    fetch(`${API}/admin/topics`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then(setTopics);
  };

  const fetchPrograms = () => {
    fetch(`${API}/admin/programs`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then(setPrograms);
  };

  const fetchInstructors = () => {
    fetch(`${API}/admin/approved-instructors`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then(setInstructors);
  };

  const fetchCourses = () => {
    fetch(`${API}/courses`)
      .then((r) => r.json())
      .then(setCourses);
  };

  useEffect(() => {
    fetchUsers();
    fetchUniversities();
    fetchTextbooks();
    fetchTopics();
    fetchPrograms();
    fetchInstructors();
    fetchCourses();
  }, []);

  const changeRole = async (id, role) => {
    await fetch(`${API}/admin/${role}/${id}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    alert("Role updated");
    fetchUsers();
  };

  const approve = async (id) => {
    await fetch(`${API}/admin/approve-instructor/${id}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    alert("Approved!");
    fetchUsers();
    fetchInstructors();
  };

  const addUniversity = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/admin/universities`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(newUniversity),
    });
    if (res.ok) {
      setNewUniversity({ name: "", country: "", website: "" });
      fetchUniversities();
    } else {
      const data = await res.json();
      alert(data.msg || "Failed to add university");
    }
  };

  const addTextbook = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/admin/textbooks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(newTextbook),
    });
    if (res.ok) {
      setNewTextbook({ bookName: "" });
      fetchTextbooks();
    } else {
      const data = await res.json();
      alert(data.msg || "Failed to add textbook");
    }
  };

  const addTopic = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/admin/topics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(newTopic),
    });
    if (res.ok) {
      setNewTopic({ name: "", description: "" });
      fetchTopics();
    } else {
      const data = await res.json();
      alert(data.msg || "Failed to add topic");
    }
  };

  const addProgram = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/admin/programs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(newProgram),
    });
    if (res.ok) {
      setNewProgram({ name: "", type: "", description: "" });
      fetchPrograms();
    } else {
      const data = await res.json();
      alert(data.msg || "Failed to add program");
    }
  };

  const createCourse = async (e) => {
    e.preventDefault();
    if (!courseForm.instructors || courseForm.instructors.length === 0 || !courseForm.university || !courseForm.textbook || !courseForm.topic) {
      alert("Please select at least one instructor, a university, a textbook, and a topic.");
      return;
    }
    const res = await fetch(`${API}/courses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: courseForm.title,
        description: courseForm.description,
        skillLevel: courseForm.skillLevel,
        durationWeeks: courseForm.durationWeeks ? Number(courseForm.durationWeeks) : undefined,
        instructors: courseForm.instructors,
        university: courseForm.university,
        textbook: courseForm.textbook,
        topic: courseForm.topic,
        program: courseForm.program || undefined,
      }),
    });
    if (res.ok) {
      setCourseForm({ title: "", description: "", skillLevel: "beginner", durationWeeks: "", instructors: [], university: "", textbook: "", topic: "", program: "" });
      alert("Course created!");
      fetchCourses();
    } else {
      const data = await res.json();
      alert(data.error || "Failed to create course");
    }
  };

  const toggleInstructor = (instructorId) => {
    setCourseForm((f) => ({
      ...f,
      instructors: f.instructors.includes(instructorId)
        ? f.instructors.filter((id) => id !== instructorId)
        : [...f.instructors, instructorId],
    }));
  };

  const openEdit = (course) => {
    setEditingCourse(course);
  };

  const toggleEditInstructor = (instructorId) => {
    setEditingCourse((c) => {
      if (!c) return c;
      const current = Array.isArray(c.instructors) ? c.instructors : [];
      const ids = current.map((x) => (typeof x === "object" ? x._id : x));
      const nextIds = ids.includes(instructorId) ? ids.filter((id) => id !== instructorId) : [...ids, instructorId];
      // store as ids; backend accepts ids
      return { ...c, instructors: nextIds };
    });
  };

  const saveEdit = async () => {
    if (!editingCourse) return;
    if (!editingCourse.title || !editingCourse.university || !editingCourse.textbook || !editingCourse.topic || !editingCourse.instructors || editingCourse.instructors.length === 0) {
      alert("Title, at least one instructor, university, textbook, and topic are required.");
      return;
    }
    const res = await fetch(`${API}/courses/${editingCourse._id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: editingCourse.title,
        description: editingCourse.description,
        skillLevel: editingCourse.skillLevel,
        durationWeeks: editingCourse.durationWeeks ? Number(editingCourse.durationWeeks) : undefined,
        instructors: editingCourse.instructors.map((x) => (typeof x === "object" ? x._id : x)),
        university: typeof editingCourse.university === "object" ? editingCourse.university._id : editingCourse.university,
        textbook: typeof editingCourse.textbook === "object" ? editingCourse.textbook._id : editingCourse.textbook,
        topic: typeof editingCourse.topic === "object" ? editingCourse.topic?._id : editingCourse.topic,
        program: editingCourse.program ? (typeof editingCourse.program === "object" ? editingCourse.program?._id : editingCourse.program) : undefined,
      }),
    });
    if (res.ok) {
      alert("Course updated!");
      setEditingCourse(null);
      fetchCourses();
    } else {
      const data = await res.json();
      alert(data.error || data.msg || "Failed to update course");
    }
  };

  const deleteCourse = async (courseId) => {
    const ok = window.confirm("Delete this course? This cannot be undone.");
    if (!ok) return;
    const res = await fetch(`${API}/courses/${courseId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      fetchCourses();
    } else {
      const data = await res.json();
      alert(data.msg || "Failed to delete course");
    }
  };

  return (
    <div className="p-10 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Admin Panel</h1>

      {/* CREATE COURSE */}
      <section className="bg-white shadow p-6 rounded-lg mb-10">
        <h2 className="text-xl font-bold mb-4">Create Course</h2>
        <p className="text-sm text-gray-600 mb-4">
          Assign one or more approved instructors, a partner university, and a reference textbook. Students are added when they enroll.
        </p>
        <form onSubmit={createCourse} className="space-y-3">
          <input
            placeholder="Course title"
            className="border p-2 w-full rounded"
            value={courseForm.title}
            onChange={(e) => setCourseForm((f) => ({ ...f, title: e.target.value }))}
            required
          />
          <textarea
            placeholder="Description"
            className="border p-2 w-full rounded"
            value={courseForm.description}
            onChange={(e) => setCourseForm((f) => ({ ...f, description: e.target.value }))}
          />
          <select
            className="border p-2 rounded"
            value={courseForm.skillLevel}
            onChange={(e) => setCourseForm((f) => ({ ...f, skillLevel: e.target.value }))}
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <input
            type="number"
            placeholder="Duration (weeks)"
            className="border p-2 rounded"
            value={courseForm.durationWeeks}
            onChange={(e) => setCourseForm((f) => ({ ...f, durationWeeks: e.target.value }))}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Assign instructors (select one or more)</label>
            {instructors.length === 0 ? (
              <p className="text-sm text-amber-600">No approved instructors yet. Approve pending instructors below.</p>
            ) : (
              <div className="border rounded p-3 max-h-48 overflow-y-auto space-y-2">
                {instructors.map((i) => (
                  <label key={i._id} className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded">
                    <input
                      type="checkbox"
                      checked={courseForm.instructors.includes(i._id)}
                      onChange={() => toggleInstructor(i._id)}
                      className="mr-2"
                    />
                    <span>{i.name} ({i.email})</span>
                  </label>
                ))}
              </div>
            )}
            {courseForm.instructors.length > 0 && (
              <p className="text-sm text-green-600 mt-1">{courseForm.instructors.length} instructor(s) selected</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Partner university</label>
            <select
              className="border p-2 w-full rounded"
              value={courseForm.university}
              onChange={(e) => setCourseForm((f) => ({ ...f, university: e.target.value }))}
              required
            >
              <option value="">Select university</option>
              {universities.map((u) => (
                <option key={u._id} value={u._id}>{u.name}{u.country ? `, ${u.country}` : ""}</option>
              ))}
            </select>
            {universities.length === 0 && (
              <p className="text-sm text-amber-600 mt-1">Add a university below first.</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reference textbook</label>
            <select
              className="border p-2 w-full rounded"
              value={courseForm.textbook}
              onChange={(e) => setCourseForm((f) => ({ ...f, textbook: e.target.value }))}
              required
            >
              <option value="">Select textbook</option>
              {textbooks.map((t) => (
                <option key={t._id} value={t._id}>{t.bookName}</option>
              ))}
            </select>
            {textbooks.length === 0 && (
              <p className="text-sm text-amber-600 mt-1">Add a textbook below first.</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
            <select
              className="border p-2 w-full rounded"
              value={courseForm.topic}
              onChange={(e) => setCourseForm((f) => ({ ...f, topic: e.target.value }))}
              required
            >
              <option value="">Select topic</option>
              {topics.map((t) => (
                <option key={t._id} value={t._id}>{t.name}</option>
              ))}
            </select>
            {topics.length === 0 && (
              <p className="text-sm text-amber-600 mt-1">Add a topic below first.</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Program</label>
            <select
              className="border p-2 w-full rounded"
              value={courseForm.program}
              onChange={(e) => setCourseForm((f) => ({ ...f, program: e.target.value }))}
            >
              <option value="">Select program (optional)</option>
              {programs.map((p) => (
                <option key={p._id} value={p._id}>{p.name}{p.type ? ` (${p.type})` : ""}</option>
              ))}
            </select>
            {programs.length === 0 && (
              <p className="text-sm text-amber-600 mt-1">Add a program below to assign.</p>
            )}
          </div>
          <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded">
            Create Course
          </button>
        </form>
      </section>

      {/* COURSES (EDIT / DELETE) */}
      <section className="bg-white shadow p-6 rounded-lg mb-10">
        <h2 className="text-xl font-bold mb-4">Manage Courses</h2>
        <p className="text-sm text-gray-600 mb-4">Edit course details and add/remove instructors. Delete courses if needed.</p>

        <div className="space-y-3">
          {courses.map((c) => (
            <div key={c._id} className="border rounded p-4 flex justify-between items-start gap-4">
              <div className="min-w-0">
                <p className="font-bold truncate">{c.title}</p>
                <p className="text-sm text-gray-600 line-clamp-2">{c.description}</p>
                <p className="text-xs text-gray-500 mt-2">
                  University: {c.university?.name || "—"} · Program: {c.program?.name || "—"} · Topic: {c.topic?.name || "—"} · Textbook: {c.textbook?.bookName || "—"} · Instructors: {Array.isArray(c.instructors) ? c.instructors.length : 0}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => openEdit(c)} className="bg-amber-500 text-white px-3 py-1 rounded text-sm">Edit</button>
                <button onClick={() => deleteCourse(c._id)} className="bg-red-600 text-white px-3 py-1 rounded text-sm">Delete</button>
              </div>
            </div>
          ))}
          {courses.length === 0 && <p className="text-gray-500">No courses yet.</p>}
        </div>

        {/* EDIT PANEL */}
        {editingCourse && (
          <div className="mt-6 border-t pt-6">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold">Edit: {editingCourse.title}</h3>
              <button className="text-sm text-gray-600" onClick={() => setEditingCourse(null)}>Close</button>
            </div>
            <div className="space-y-3">
              <input
                className="border p-2 w-full rounded"
                value={editingCourse.title || ""}
                onChange={(e) => setEditingCourse((c) => ({ ...c, title: e.target.value }))}
              />
              <textarea
                className="border p-2 w-full rounded"
                value={editingCourse.description || ""}
                onChange={(e) => setEditingCourse((c) => ({ ...c, description: e.target.value }))}
              />
              <select
                className="border p-2 rounded"
                value={editingCourse.skillLevel || "beginner"}
                onChange={(e) => setEditingCourse((c) => ({ ...c, skillLevel: e.target.value }))}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              <input
                type="number"
                className="border p-2 rounded"
                placeholder="Duration (weeks)"
                value={editingCourse.durationWeeks || ""}
                onChange={(e) => setEditingCourse((c) => ({ ...c, durationWeeks: e.target.value }))}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Partner university</label>
                <select
                  className="border p-2 w-full rounded"
                  value={typeof editingCourse.university === "object" ? editingCourse.university?._id : editingCourse.university || ""}
                  onChange={(e) => setEditingCourse((c) => ({ ...c, university: e.target.value }))}
                >
                  <option value="">Select university</option>
                  {universities.map((u) => (
                    <option key={u._id} value={u._id}>{u.name}{u.country ? `, ${u.country}` : ""}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reference textbook</label>
                <select
                  className="border p-2 w-full rounded"
                  value={typeof editingCourse.textbook === "object" ? editingCourse.textbook?._id : editingCourse.textbook || ""}
                  onChange={(e) => setEditingCourse((c) => ({ ...c, textbook: e.target.value }))}
                >
                  <option value="">Select textbook</option>
                  {textbooks.map((t) => (
                    <option key={t._id} value={t._id}>{t.bookName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
                <select
                  className="border p-2 w-full rounded"
                  value={typeof editingCourse.topic === "object" ? editingCourse.topic?._id : editingCourse.topic || ""}
                  onChange={(e) => setEditingCourse((c) => ({ ...c, topic: e.target.value }))}
                >
                  <option value="">Select topic</option>
                  {topics.map((t) => (
                    <option key={t._id} value={t._id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Program</label>
                <select
                  className="border p-2 w-full rounded"
                  value={typeof editingCourse.program === "object" ? editingCourse.program?._id : editingCourse.program || ""}
                  onChange={(e) => setEditingCourse((c) => ({ ...c, program: e.target.value }))}
                >
                  <option value="">Select program (optional)</option>
                  {programs.map((p) => (
                    <option key={p._id} value={p._id}>{p.name}{p.type ? ` (${p.type})` : ""}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Instructors</label>
                <div className="border rounded p-3 max-h-48 overflow-y-auto space-y-2">
                  {instructors.map((i) => {
                    const current = Array.isArray(editingCourse.instructors) ? editingCourse.instructors : [];
                    const ids = current.map((x) => (typeof x === "object" ? x._id : x));
                    return (
                      <label key={i._id} className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded">
                        <input
                          type="checkbox"
                          checked={ids.includes(i._id)}
                          onChange={() => toggleEditInstructor(i._id)}
                          className="mr-2"
                        />
                        <span>{i.name} ({i.email})</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2">
                <button onClick={saveEdit} className="bg-indigo-600 text-white px-4 py-2 rounded">Save changes</button>
                <button onClick={() => setEditingCourse(null)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded">Cancel</button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* UNIVERSITIES */}
      <section className="bg-white shadow p-6 rounded-lg mb-10">
        <h2 className="text-xl font-bold mb-4">Universities</h2>
        <p className="text-sm text-gray-600 mb-4">Add partner universities. This list is shared by all admins.</p>
        <form onSubmit={addUniversity} className="flex flex-wrap gap-2 mb-4">
          <input
            placeholder="University name"
            className="border p-2 rounded"
            value={newUniversity.name}
            onChange={(e) => setNewUniversity((u) => ({ ...u, name: e.target.value }))}
            required
          />
          <input
            placeholder="Country"
            className="border p-2 rounded"
            value={newUniversity.country}
            onChange={(e) => setNewUniversity((u) => ({ ...u, country: e.target.value }))}
          />
          <input
            placeholder="Website"
            className="border p-2 rounded"
            value={newUniversity.website}
            onChange={(e) => setNewUniversity((u) => ({ ...u, website: e.target.value }))}
          />
          <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">Add University</button>
        </form>
        <ul className="space-y-2">
          {universities.map((u) => (
            <li key={u._id} className="flex justify-between items-center py-2 border-b">
              <span className="font-medium">{u.name}</span>
              <span className="text-gray-500 text-sm">{u.country}{u.website ? ` · ${u.website}` : ""}</span>
            </li>
          ))}
          {universities.length === 0 && <li className="text-gray-500">No universities yet.</li>}
        </ul>
      </section>

      {/* PROGRAMS */}
      <section className="bg-white shadow p-6 rounded-lg mb-10">
        <h2 className="text-xl font-bold mb-4">Programs</h2>
        <p className="text-sm text-gray-600 mb-4">Add programs (e.g. certificate, diploma, degree). Assign a program to each course when creating or editing it.</p>
        <form onSubmit={addProgram} className="flex flex-wrap gap-2 mb-4">
          <input
            placeholder="Program name"
            className="border p-2 rounded"
            value={newProgram.name}
            onChange={(e) => setNewProgram((p) => ({ ...p, name: e.target.value }))}
            required
          />
          <input
            placeholder="Type (e.g. certificate, diploma, degree)"
            className="border p-2 rounded"
            value={newProgram.type}
            onChange={(e) => setNewProgram((p) => ({ ...p, type: e.target.value }))}
          />
          <input
            placeholder="Description"
            className="border p-2 rounded"
            value={newProgram.description}
            onChange={(e) => setNewProgram((p) => ({ ...p, description: e.target.value }))}
          />
          <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">Add Program</button>
        </form>
        <ul className="space-y-2">
          {programs.map((p) => (
            <li key={p._id} className="flex justify-between items-center py-2 border-b">
              <span className="font-medium">{p.name}</span>
              <span className="text-gray-500 text-sm">{p.type}{p.description ? ` · ${p.description}` : ""}</span>
            </li>
          ))}
          {programs.length === 0 && <li className="text-gray-500">No programs yet.</li>}
        </ul>
      </section>

      {/* TOPICS */}
      <section className="bg-white shadow p-6 rounded-lg mb-10">
        <h2 className="text-xl font-bold mb-4">Topics</h2>
        <p className="text-sm text-gray-600 mb-4">Add topics. Assign exactly one topic to each course when creating or editing it.</p>
        <form onSubmit={addTopic} className="flex flex-wrap gap-2 mb-4">
          <input
            placeholder="Topic name"
            className="border p-2 rounded"
            value={newTopic.name}
            onChange={(e) => setNewTopic((t) => ({ ...t, name: e.target.value }))}
            required
          />
          <input
            placeholder="Description (optional)"
            className="border p-2 rounded"
            value={newTopic.description}
            onChange={(e) => setNewTopic((t) => ({ ...t, description: e.target.value }))}
          />
          <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">Add Topic</button>
        </form>
        <ul className="space-y-2">
          {topics.map((t) => (
            <li key={t._id} className="flex justify-between items-center py-2 border-b">
              <span className="font-medium">{t.name}</span>
              {t.description && <span className="text-gray-500 text-sm">{t.description}</span>}
            </li>
          ))}
          {topics.length === 0 && <li className="text-gray-500">No topics yet.</li>}
        </ul>
      </section>

      {/* TEXTBOOKS */}
      <section className="bg-white shadow p-6 rounded-lg mb-10">
        <h2 className="text-xl font-bold mb-4">Textbooks</h2>
        <p className="text-sm text-gray-600 mb-4">Add reference textbooks. Assign a textbook to each course when creating or editing it. Materials are managed by instructors.</p>
        <form onSubmit={addTextbook} className="flex flex-wrap gap-2 mb-4">
          <input
            placeholder="Book name"
            className="border p-2 rounded"
            value={newTextbook.bookName}
            onChange={(e) => setNewTextbook((t) => ({ ...t, bookName: e.target.value }))}
            required
          />
          <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">Add Textbook</button>
        </form>
        <ul className="space-y-2">
          {textbooks.map((t) => (
            <li key={t._id} className="flex justify-between items-center py-2 border-b">
              <span className="font-medium">{t.bookName}</span>
            </li>
          ))}
          {textbooks.length === 0 && <li className="text-gray-500">No textbooks yet.</li>}
        </ul>
      </section>

      {/* USER MANAGEMENT */}
      <section>
        <h2 className="text-xl font-bold mb-4">Users & roles</h2>
        <div className="space-y-4">
          {users.map((u) => (
            <div key={u._id} className="bg-white shadow p-4 rounded flex justify-between items-center">
              <div>
                <p className="font-bold">{u.name}</p>
                <p>{u.email}</p>
                <p className="text-sm text-gray-600">Role: {u.role}</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => changeRole(u._id, "make-admin")}
                  className="bg-purple-600 text-white px-3 py-1 rounded text-sm"
                >
                  Admin
                </button>
                <button
                  onClick={() => changeRole(u._id, "make-analyst")}
                  className="bg-blue-600 text-white px-3 py-1 rounded text-sm"
                >
                  Analyst
                </button>
                <button
                  onClick={() => changeRole(u._id, "remove-privilege")}
                  className="bg-red-600 text-white px-3 py-1 rounded text-sm"
                >
                  Remove
                </button>
                {u.role === "pendingInstructor" && (
                  <button
                    onClick={() => approve(u._id)}
                    className="bg-green-600 text-white px-3 py-1 rounded text-sm"
                  >
                    Approve Instructor
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
