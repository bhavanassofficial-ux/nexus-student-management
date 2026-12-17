import { useEffect, useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";
import "./App.css";

const courses = [
  "Computer Science",
  "Information Technology",
  "Data Science",
  "Artificial Intelligence",
];

const menu = [
  ["Overview", "◫"],
  ["Students", "♙"],
  ["Attendance", "◷"],
  ["Courses", "▤"],
  ["Performance", "↗"],
  ["Reports", "▧"],
  ["Settings", "⚙"],
];

function App() {
  const [students, setStudents] = useState(() => {
    let saved = [];

    try {
      saved = JSON.parse(localStorage.getItem("students")) || [];
    } catch {
      saved = [];
    }

    const firstNames = [
      "Aarav", "Diya", "Rohan", "Ananya", "Arjun",
      "Priya", "Kavin", "Meera", "Aditya", "Ishita",
      "Rahul", "Sneha", "Vikram", "Kavya", "Nikhil",
      "Aishwarya", "Varun", "Sanjana", "Harish", "Pooja"
    ];

    const lastNames = [
      "Sharma", "Patel", "Kumar", "Reddy", "Singh",
      "Iyer", "Nair", "Rao", "Gupta", "Mehta"
    ];

    const existingEmails = new Set(
      saved.map(s => s.email?.toLowerCase())
    );

    const demoStudents = [];

    for (let i = 0; saved.length + demoStudents.length < 100; i++) {
      const first = firstNames[i % firstNames.length];
      const last = lastNames[Math.floor(i / firstNames.length) % lastNames.length];

      const email = `${first.toLowerCase()}.${last.toLowerCase()}${i}@demo.nexus.com`;

      if (existingEmails.has(email)) continue;

      existingEmails.add(email);

      demoStudents.push({
        id: `demo-${i + 1}`,
        name: `${first} ${last}`,
        email,
        phone: `90000${String(i).padStart(5, "0")}`,
        course: courses[i % courses.length],
        marks: 60 + (i * 7) % 41,
        attendance: 70 + (i * 11) % 31
      });
    }

    return [...saved, ...demoStudents];
  });

  const [page, setPage] = useState("Overview");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState("");
  const [dark, setDark] = useState(true);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    course: "",
  });

  useEffect(() => {
    localStorage.setItem("students", JSON.stringify(students));
  }, [students]);

  function notify(message) {
    setToast(message);
    setTimeout(() => setToast(""), 2500);
  }

  function handleSubmit(e) {
    e.preventDefault();

    const duplicate = students.some(
      s => s.email.toLowerCase() === form.email.toLowerCase()
        && s.id !== editing
    );

    if (duplicate) {
      notify("Email already registered!");
      return;
    }

    if (editing) {
      setStudents(students.map(s =>
        s.id === editing ? { ...s, ...form } : s
      ));
      notify("Student updated successfully!");
    } else {
      setStudents([...students, {
        ...form,
        id: Date.now(),
        marks: 0,
        attendance: 100,
      }]);
      notify("Student registered successfully!");
    }

    setForm({ name: "", email: "", phone: "", course: "" });
    setEditing(null);
  }

  function editStudent(student) {
  setForm({
    name: student.name,
    email: student.email,
    phone: student.phone || "",
    course: student.course,
  });

  setEditing(student.id);

  setPage("Students");

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

  function deleteStudent(id) {
    if (window.confirm("Are you sure you want to delete this student?")) {
      setStudents(students.filter(s => s.id !== id));
      notify("Student deleted.");
    }
  }

  const filtered = students.filter(s =>
    `${s.name} ${s.email} ${s.course}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const average = students.length
    ? Math.round(students.reduce((sum, s) => sum + Number(s.marks || 0), 0) / students.length)
    : 0;

  const averageAttendance = students.length
    ? Math.round(students.reduce((sum, s) => sum + Number(s.attendance ?? 100), 0) / students.length)
    : 0;

  const chartData = [
    { month: "Jul", students: 12 },
    { month: "Aug", students: 19 },
    { month: "Sep", students: 15 },
    { month: "Oct", students: 27 },
    { month: "Nov", students: 23 },
    { month: "Dec", students: students.length },
  ];

  const pieData = courses.map(course => ({
    name: course,
    value: students.filter(s => s.course === course).length,
  })).filter(item => item.value > 0);

  function exportCSV() {
    const header = "Name,Email,Phone,Course,Marks,Attendance";

    const rows = students.map(s =>
      [s.name, s.email, s.phone, s.course, s.marks, s.attendance]
        .map(value => `"${String(value ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );

    const blob = new Blob([[header, ...rows].join("\n")], {
      type: "text/csv",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "nexus-student-report.csv";
    link.click();

    URL.revokeObjectURL(url);
    notify("Report downloaded!");
  }

  function updateNumber(student, field, label) {
    const value = prompt(`Enter ${label} (0–100):`, student[field] ?? 0);

    if (value === null) return;

    if (value.trim() === "" || !Number.isFinite(Number(value)) ||
      Number(value) < 0 || Number(value) > 100) {
      notify("Enter a valid number from 0 to 100.");
      return;
    }

    setStudents(students.map(s =>
      s.id === student.id ? { ...s, [field]: Number(value) } : s
    ));

    notify(`${label} updated!`);
  }

  return (
    <div className={`app-shell ${dark ? "dark" : "light"}`}>

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">N</div>
          <div>
            <h2>NEXUS<span>.</span></h2>
            <small>STUDENT PLATFORM</small>
          </div>
        </div>

        <p className="menu-label">WORKSPACE</p>

        <nav>
          {menu.map(([name, icon]) => (
            <button
              key={name}
              className={`nav-item ${page === name ? "active" : ""}`}
              onClick={() => setPage(name)}
            >
              <span>{icon}</span>
              {name}
              {page === name && <i />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span className="online-dot"></span>
          <span>System operational</span>
          <small>v2.0.0</small>
        </div>
      </aside>

      <main className="main-area">

        <header className="topbar">
          <div>
            <p className="breadcrumb">
              WORKSPACE / {page.toUpperCase()}
            </p>
            <h1>{page === "Overview" ? "Dashboard" : page}</h1>
          </div>

          <div className="top-actions">
            <button className="theme-btn" onClick={() => setDark(!dark)}>
              {dark ? "☀ Light mode" : "☾ Dark mode"}
            </button>
            <div className="avatar">A</div>
          </div>
        </header>

        {page === "Overview" && (
          <>
            <section className="welcome-banner">
              <div className="banner-content">
                <span className="eyebrow">YOUR CAMPUS. YOUR CONTROL.</span>
                <h2>
                  Manage smarter.<br />
                  <span>Grow together.</span>
                </h2>
                <p>Your student management workspace is ready.</p>
                <button onClick={() => setPage("Students")}>
                  Explore students ↗
                </button>
              </div>
              <div className="banner-decoration">N</div>
            </section>

            <section className="stats-grid">
              <Stat title="Total Students" value={students.length} icon="♙" />
              <Stat title="Average Marks" value={`${average}%`} icon="↗" />
              <Stat title="Attendance" value={`${averageAttendance}%`} icon="◷" />
              <Stat title="Available Courses" value={courses.length} icon="▤" />
            </section>

            <section className="dashboard-grid">
              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Student activity</h3>
                    <p>Registration overview</p>
                  </div>
                  <span className="tag">OVERVIEW</span>
                </div>

                <div className="chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="limeFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#c5ff45" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#c5ff45" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="month" stroke="#929b8e" />
                      <YAxis stroke="#929b8e" />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="students"
                        stroke="#c5ff45"
                        fill="url(#limeFill)"
                        strokeWidth={3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Course distribution</h3>
                    <p>Students by course</p>
                  </div>
                </div>

                <div className="chart">
                  {pieData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={55}
                          outerRadius={85}
                          paddingAngle={5}
                        >
                          {pieData.map((item, index) => (
                            <Cell
                              key={item.name}
                              fill={["#c5ff45", "#7e8cff", "#35c6a5", "#ffad66"][index % 4]}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="empty">Add students to see distribution.</p>
                  )}
                </div>

                <p className="muted center">
                  {students.length} student records
                </p>
              </div>
            </section>

            <StudentList
              students={students.slice(0, 5)}
              onEdit={editStudent}
              onDelete={deleteStudent}
              title="Recent students"
            />
          </>
        )}

        {page === "Students" && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Student directory</h3>
                <p>Register and manage student records</p>
              </div>
              <span className="tag">{students.length} RECORDS</span>
            </div>

            <form className="student-form" onSubmit={handleSubmit}>
              <input
                placeholder="Full name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
              />

              <input
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />

              <input
                placeholder="Phone number"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
              />

              <select
                value={form.course}
                onChange={e => setForm({ ...form, course: e.target.value })}
                required
              >
                <option value="">Select course</option>
                {courses.map(c => <option key={c}>{c}</option>)}
              </select>

              <button className="primary-btn" type="submit">
                {editing ? "Save changes" : "+ Add student"}
              </button>

              {editing && (
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => {
                    setEditing(null);
                    setForm({ name: "", email: "", phone: "", course: "" });
                  }}
                >
                  Cancel
                </button>
              )}
            </form>

            <div className="search-row">
              <input
                placeholder="⌕  Search by name, email or course..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <button className="secondary-btn" onClick={exportCSV}>
                ↓ Export CSV
              </button>
            </div>

            <StudentList
              students={filtered}
              onEdit={editStudent}
              onDelete={deleteStudent}
            />
          </section>
        )}

        {page === "Attendance" && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Attendance tracker</h3>
                <p>Monitor student attendance percentages</p>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>STUDENT</th>
                    <th>COURSE</th>
                    <th>ATTENDANCE</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(s => (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>{s.course}</td>
                      <td>{s.attendance ?? 100}%</td>
                      <td>
                        <button
                          className="secondary-btn"
                          onClick={() => updateNumber(s, "attendance", "attendance")}
                        >
                          Update
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {page === "Courses" && (
          <section className="course-grid">
            {courses.map((course, index) => (
              <div className="panel course-card" key={course}>
                <div className="course-icon">
                  {["⌘", "◈", "⌁", "✳"][index]}
                </div>
                <span className="tag">PROGRAM 0{index + 1}</span>
                <h3>{course}</h3>
                <p>
                  {students.filter(s => s.course === course).length} enrolled students
                </p>
              </div>
            ))}
          </section>
        )}

        {page === "Performance" && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Academic performance</h3>
                <p>Manage marks and grades</p>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>STUDENT</th>
                    <th>COURSE</th>
                    <th>MARKS</th>
                    <th>GRADE</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(s => (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>{s.course}</td>
                      <td>{s.marks ?? 0}%</td>
                      <td>
                        <span className="tag">
                          {(s.marks ?? 0) >= 90 ? "A+" :
                            (s.marks ?? 0) >= 80 ? "A" :
                              (s.marks ?? 0) >= 70 ? "B" : "C"}
                        </span>
                      </td>
                      <td>
                        <button
                          className="secondary-btn"
                          onClick={() => updateNumber(s, "marks", "marks")}
                        >
                          Update marks
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {page === "Reports" && (
          <section className="panel report-panel">
            <div className="report-icon">▧</div>
            <h2>Your student report</h2>
            <p>
              Download your student directory as a CSV file.
              Open it using Excel or Google Sheets.
            </p>

            <div className="report-stats">
              <div><strong>{students.length}</strong><span>Students</span></div>
              <div><strong>{courses.length}</strong><span>Courses</span></div>
              <div><strong>{average}%</strong><span>Average marks</span></div>
            </div>

            <button className="primary-btn" onClick={exportCSV}>
              ↓ Download CSV report
            </button>
          </section>
        )}

        {page === "Settings" && (
          <section className="panel settings-panel">
            <h3>Workspace settings</h3>
            <p>Personalise your NEXUS dashboard.</p>

            <div className="setting-row">
              <div>
                <strong>Appearance</strong>
                <p>Switch between dark and light themes.</p>
              </div>
              <button className="secondary-btn" onClick={() => setDark(!dark)}>
                {dark ? "Switch to light" : "Switch to dark"}
              </button>
            </div>

            <div className="setting-row">
              <div>
                <strong>Local storage</strong>
                <p>Your student records are saved in this browser.</p>
              </div>
              <span className="tag">ENABLED</span>
            </div>

            <div className="setting-row">
              <div>
                <strong>Application</strong>
                <p>NEXUS Student Management Platform</p>
              </div>
              <span className="tag">VERSION 2.0</span>
            </div>
          </section>
        )}

        <footer>
          <span>© 2026 NEXUS PLATFORM</span>
          <span>BUILT FOR BETTER LEARNING.</span>
        </footer>

      </main>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function Stat({ title, value, icon }) {
  return (
    <div className="panel stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <b>{icon}</b>
      </div>
      <h2>{value}</h2>
      <p>Updated workspace data</p>
    </div>
  );
}

function StudentList({ students, onEdit, onDelete, title = "Student records" }) {
  return (
    <div className="panel student-list">
      <div className="panel-heading">
        <div>
          <h3>{title}</h3>
          <p>Student information and records</p>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>STUDENT</th>
              <th>EMAIL</th>
              <th>COURSE</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>

          <tbody>
            {students.length ? students.map(s => (
              <tr key={s.id}>
                <td>
                  <div className="student-name">
                    <span className="student-avatar">
                      {s.name?.charAt(0).toUpperCase()}
                    </span>
                    {s.name}
                  </div>
                </td>
                <td>{s.email}</td>
                <td>{s.course}</td>
                <td><span className="status">● Active</span></td>
                <td className="actions-cell">
                  <button className="table-action" onClick={() => onEdit(s)}>
                    Edit
                  </button>
                  <button className="table-action delete" onClick={() => onDelete(s.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="5" className="empty">
                  No students found. Add a student to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;