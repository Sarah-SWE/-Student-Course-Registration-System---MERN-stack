import { useEffect, useState } from 'react';
import { useAuth } from '../../AuthContext.jsx';
import { EmptyRow, Notice, PageHeader } from '../../components/ui.jsx';
import { api, dropCourse } from '../../api.js';

export default function MyCourses() {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [notice, setNotice] = useState(null);
  const [droppingId, setDroppingId] = useState(null);

  const loadRegistrations = () => {
    api(`/registrations/student/${user.studentNumber}`)
      .then((r) => setRegistrations(r.registrations))
      .catch((e) => setNotice({ type: 'error', text: e.message }));
  };

  useEffect(() => {
    loadRegistrations();
  }, []);

  const handleDrop = async (registrationId, courseCode) => {
  setDroppingId(registrationId);
  setNotice(null);
  try {
    const res = await dropCourse(registrationId);
    setRegistrations((prev) => prev.filter((r) => r.id !== registrationId));
    setNotice({ type: 'success', text: res.message || `${courseCode} dropped.` });
  } catch (err) {
    setNotice({ type: 'error', text: err.message });
  } finally {
    setDroppingId(null);
  }
};

  const totalHours = registrations.reduce((sum, r) => sum + r.course.creditHours, 0);

  return (
    <>
      <PageHeader
        title="My courses"
        subtitle={registrations.length ? `${registrations.length} courses, ${totalHours} credit hours in total.` : 'Courses you are registered in.'}
      />
      <Notice notice={notice} />
      <div className="panel overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-line">
            <tr>
              <th className="th">Course</th>
              <th className="th">Credit hours</th>
              <th className="th">Registered on</th>
              <th className="th">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {registrations.length === 0 && <EmptyRow cols={4} text="No registered courses" />}
            {registrations.map((r) => (
              <tr key={r.id}>
                <td className="td">
                  <b>{r.course.code}</b> <span className="text-slate-600">{r.course.name}</span>
                </td>
                <td className="td">{r.course.creditHours}</td>
                <td className="td text-slate-600">
                  {new Date(r.registeredAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </td>
                <td className="td">
                  <button
                    type="button"
                    onClick={() => handleDrop(r.id, r.course.code)}
                    disabled={droppingId === r.id}
                    className="px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition disabled:opacity-50"
                  >
                    {droppingId === r.id ? 'Dropping...' : 'Drop'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
