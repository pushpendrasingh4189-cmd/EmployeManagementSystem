import { useState, type FormEvent } from 'react';
import { useQuery } from 'react-query';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { checkInAttendance, checkOutAttendance, getAttendance, updateAttendance } from '../services/api';

const AttendancePage = () => {
  const { user } = useAuth();
  const isManager = ['admin', 'hr'].includes((user?.role || '').toLowerCase());
  const { data, isLoading, refetch } = useQuery('attendance', getAttendance);
  const records = data?.data || [];
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ check_in: '', check_out: '', status: 'Present' });

  const handleCheckIn = async () => {
    try {
      await checkInAttendance();
      toast.success('Checked in');
      refetch();
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || 'Unable to check in');
    }
  };

  const handleCheckOut = async () => {
    try {
      await checkOutAttendance();
      toast.success('Checked out');
      refetch();
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || 'Unable to check out');
    }
  };

  const handleEdit = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingId) return;
    try {
      await updateAttendance(editingId, editForm);
      toast.success('Attendance updated');
      setEditingId(null);
      refetch();
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || 'Unable to update attendance');
    }
  };

  return (
    <div className="space-y-6">
      {!isManager && (
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Attendance</h2>
          <div className="mt-4 flex gap-3">
            <button onClick={handleCheckIn} className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white">Check In</button>
            <button onClick={handleCheckOut} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Check Out</button>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Attendance Records</h2>
        {editingId && (
          <form onSubmit={handleEdit} className="mt-4 grid gap-3 rounded-xl border border-slate-200 p-4 md:grid-cols-3">
            <input value={editForm.check_in} onChange={(event) => setEditForm({ ...editForm, check_in: event.target.value })} placeholder="Check In" className="rounded-lg border border-slate-200 px-3 py-2" />
            <input value={editForm.check_out} onChange={(event) => setEditForm({ ...editForm, check_out: event.target.value })} placeholder="Check Out" className="rounded-lg border border-slate-200 px-3 py-2" />
            <select value={editForm.status} onChange={(event) => setEditForm({ ...editForm, status: event.target.value })} className="rounded-lg border border-slate-200 px-3 py-2">
              <option>Present</option>
              <option>Absent</option>
              <option>Late</option>
              <option>Half Day</option>
            </select>
            <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white md:col-span-3">Save</button>
          </form>
        )}
        {isLoading ? <p className="mt-4 text-sm text-slate-500">Loading attendance…</p> : records.length === 0 ? <p className="mt-4 text-sm text-slate-500">No attendance records yet.</p> : (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b text-left text-slate-500">
                  <th className="py-3">Employee</th>
                  <th className="py-3">Date</th>
                  <th className="py-3">Check In</th>
                  <th className="py-3">Check Out</th>
                  <th className="py-3">Status</th>
                  {isManager && <th className="py-3">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {records.map((record: any) => (
                  <tr key={record.id} className="border-b text-slate-700">
                    <td className="py-3">{record.employee_name}</td>
                    <td className="py-3">{record.date}</td>
                    <td className="py-3">{record.check_in}</td>
                    <td className="py-3">{record.check_out}</td>
                    <td className="py-3">{record.status}</td>
                    {isManager && <td className="py-3"><button onClick={() => { setEditingId(record.id); setEditForm({ check_in: record.check_in || '', check_out: record.check_out || '', status: record.status || 'Present' }); }} className="rounded bg-slate-100 px-2 py-1 text-xs">Edit</button></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendancePage;
