import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { useAuth } from '../../AuthContext.jsx';
import { EmptyRow, Notice, PageHeader, SeatBar } from '../../components/ui.jsx';

export default function Catalog() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [mine, setMine] = useState([]);
  const [notice, setNotice] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const fail = (e) => setNotice({ type: 'error', text: e.message });
  const load = () => {
    api('/courses/available').then(setCourses).catch(fail);
    api(`/registrations/student/${user.studentNumber}`).then((r) => setMine(r.registrations.map((x) => x.course.id))).catch(fail);
  };
  useEffect(() => { load(); }, []);

  async function register(courseId) {
    setBusyId(courseId);
    try {
      const res = await api('/registrations', { method: 'POST', body: { courseId } });
      setNotice({ type: 'success', text: res.message });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
      load();
    }
  }

  return (
    <>
      <PageHeader title="Available courses" subtitle="Courses that still have a free seat." />
      <Notice notice={notice} />
      <div className="panel overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-line"><tr>
            <th className="th">Course</th><th className="th">Credit hours</th><th className="th">Seats</th><th className="th"></th>
          </tr></thead>
          <tbody className="divide-y divide-line">
            {courses.length === 0 && <EmptyRow cols={4} text="No available courses" />}
            {courses.map((c) => (
              <tr key={c._id}>
                <td className="td"><b>{c.code}</b> <span className="text-slate-600">{c.name}</span></td>
                <td className="td">{c.creditHours}</td>
                <td className="td"><SeatBar taken={c.seatsTaken} max={c.maxSeats} /></td>
                <td className="td text-right">
                  {mine.includes(c._id)
                    ? <span className="text-sm font-medium text-pine">Registered</span>
                    : <button className="btn" disabled={busyId === c._id} onClick={() => register(c._id)}>Register</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
