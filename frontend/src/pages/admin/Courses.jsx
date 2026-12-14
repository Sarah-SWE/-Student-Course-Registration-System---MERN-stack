import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { EmptyRow, Field, Notice, PageHeader, SeatBar } from '../../components/ui.jsx';

const empty = { code: '', name: '', creditHours: '', maxSeats: '' };

export default function Courses() {
  const [form, setForm] = useState(empty);
  const [courses, setCourses] = useState([]);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () =>
    api(availableOnly ? '/courses/available' : '/courses')
      .then(setCourses)
      .catch((e) => setNotice({ type: 'error', text: e.message }));
  useEffect(() => { load(); }, [availableOnly]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api('/courses', { method: 'POST', body: form });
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
      <PageHeader title="Courses" subtitle="Add courses and keep an eye on how many seats are left." />
      <Notice notice={notice} />
      <form onSubmit={submit} noValidate className="panel mb-6 grid gap-4 p-5 sm:grid-cols-2">
        <Field label="Course code" placeholder="CS201" value={form.code} onChange={set('code')} />
        <Field label="Course name" value={form.name} onChange={set('name')} />
        <Field label="Credit hours" type="number" value={form.creditHours} onChange={set('creditHours')} />
        <Field label="Maximum seats" type="number" value={form.maxSeats} onChange={set('maxSeats')} />
        <div className="sm:col-span-2">
          <button className="btn" disabled={busy}>{busy ? 'Adding…' : 'Add course'}</button>
        </div>
      </form>

      <label className="mb-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} />
        Show only courses with free seats
      </label>
      <div className="panel overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-line"><tr>
            <th className="th">Code</th><th className="th">Course</th><th className="th">Credit hours</th><th className="th">Seats</th>
          </tr></thead>
          <tbody className="divide-y divide-line">
            {courses.length === 0 && (
              <EmptyRow cols={4} text={availableOnly ? 'No available courses' : 'No courses yet. Add the first course above.'} />
            )}
            {courses.map((c) => (
              <tr key={c._id}>
                <td className="td font-semibold">{c.code}</td>
                <td className="td">{c.name}</td>
                <td className="td">{c.creditHours}</td>
                <td className="td"><SeatBar taken={c.seatsTaken} max={c.maxSeats} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
