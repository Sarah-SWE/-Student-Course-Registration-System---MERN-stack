import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Notice, PageHeader } from '../../components/ui.jsx';

export default function Register() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [studentNumber, setStudentNumber] = useState('');
  const [courseId, setCourseId] = useState('');
  const [registrations, setRegistrations] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  const fail = (e) => setNotice({ type: 'error', text: e.message });
  const loadCourses = () => api('/courses/available').then(setCourses).catch(fail);
  const loadRegistrations = (n) =>
    n ? api(`/registrations/student/${n}`).then((r) => setRegistrations(r.registrations)).catch(fail) : setRegistrations(null);

  useEffect(() => { api('/students').then(setStudents).catch(fail); loadCourses(); }, []);
  useEffect(() => { loadRegistrations(studentNumber); }, [studentNumber]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api('/registrations', { method: 'POST', body: { studentNumber, courseId } });
      setNotice({ type: 'success', text: res.message });
      setCourseId('');
      loadCourses();
      loadRegistrations(studentNumber);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Registrations" subtitle="Register a student in a course and review what they are taking." />
      <Notice notice={notice} />
      <div className="grid gap-6 md:grid-cols-2">
        <form onSubmit={submit} noValidate className="panel space-y-4 p-5">
          <h2 className="font-display text-lg font-bold">Register a student</h2>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Student</span>
            <select className="input" value={studentNumber} onChange={(e) => setStudentNumber(e.target.value)}>
              <option value="">Choose a student</option>
              {students.map((s) => <option key={s._id} value={s.studentNumber}>{s.studentNumber} — {s.fullName}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Course</span>
            <select className="input" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">{courses.length ? 'Choose a course' : 'No available courses'}</option>
              {courses.map((c) => <option key={c._id} value={c._id}>{c.code} — {c.name} ({c.seatsLeft} left)</option>)}
            </select>
          </label>
          <button className="btn" disabled={busy}>{busy ? 'Registering…' : 'Register student'}</button>
        </form>

        <section className="panel p-5">
          <h2 className="font-display text-lg font-bold">Registered courses</h2>
          {registrations === null && <p className="mt-3 text-sm text-slate-500">Choose a student to see their courses.</p>}
          {registrations?.length === 0 && <p className="mt-3 text-sm text-slate-500">No registered courses</p>}
          {registrations?.length > 0 && (
            <ul className="mt-3 divide-y divide-line">
              {registrations.map((r) => (
                <li key={r.id} className="flex justify-between py-2.5 text-sm">
                  <span><b>{r.course.code}</b> {r.course.name}</span>
                  <span className="text-slate-500">{r.course.creditHours} credit hours</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
