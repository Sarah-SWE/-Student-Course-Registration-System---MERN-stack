import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { EmptyRow, Field, Notice, PageHeader } from '../../components/ui.jsx';

const empty = { studentNumber: '', fullName: '', email: '', password: '' };

export default function Students() {
  const [form, setForm] = useState(empty);
  const [students, setStudents] = useState([]);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => api('/students').then(setStudents).catch((e) => setNotice({ type: 'error', text: e.message }));
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api('/students', { method: 'POST', body: form });
      setNotice({ type: 'success', text: res.message });
      setForm(empty);
      load();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Students" subtitle="Add a student and give them a sign-in password." />
      <Notice notice={notice} />
      <form onSubmit={submit} noValidate className="panel mb-6 grid gap-4 p-5 sm:grid-cols-2">
        <Field label="Student number" value={form.studentNumber} onChange={set('studentNumber')} />
        <Field label="Full name" value={form.fullName} onChange={set('fullName')} />
        <Field label="Email" type="email" value={form.email} onChange={set('email')} />
        <Field label="Initial password" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} />
        <div className="sm:col-span-2">
          <button className="btn" disabled={busy}>{busy ? 'Adding…' : 'Add student'}</button>
        </div>
      </form>

      <div className="panel overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-line"><tr>
            <th className="th">Student number</th><th className="th">Full name</th><th className="th">Email</th>
          </tr></thead>
          <tbody className="divide-y divide-line">
            {students.length === 0 && <EmptyRow cols={3} text="No students yet. Add the first student above." />}
            {students.map((s) => (
              <tr key={s._id}>
                <td className="td font-semibold">{s.studentNumber}</td>
                <td className="td">{s.fullName}</td>
                <td className="td text-slate-600">{s.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
