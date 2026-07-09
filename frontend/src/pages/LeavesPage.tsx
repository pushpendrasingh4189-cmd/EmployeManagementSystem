import { useState, type FormEvent } from 'react';
import { useQuery } from 'react-query';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { cancelLeave, createLeave, getLeaves, updateLeaveStatus } from '../services/api';

const LeavesPage = () => {
  const { user } = useAuth();
  const isManager = ['admin', 'hr'].includes((user?.role || '').toLowerCase());
  const { data, isLoading, refetch } = useQuery('leaves', getLeaves);
  const leaves = data?.data || [];
  const [form, setForm] = useState({ leave_type: 'Casual Leave', start_date: '', end_date: '', reason: '', balance: '5' });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await createLeave({ ...form, balance: Number(form.balance) });
      toast.success('Leave request submitted');
      setForm({ leave_type: 'Casual Leave', start_date: '', end_date: '', reason: '', balance: '5' });
      refetch();
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || 'Could not submit leave');
    }
  };

  const handleDecision = async (leaveId: number, status: string) => {
    try {
      await updateLeaveStatus(leaveId, { status, approval_comment: 'Reviewed' });
      toast.success(`Leave ${status.toLowerCase()}`);
      refetch();
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || 'Could not update leave');
    }
  };

  const handleCancel = async (leaveId: number) => {
    try {
      await cancelLeave(leaveId);
      toast.success('Leave request cancelled');
      refetch();
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || 'Could not cancel leave');
    }
  };

  return (
    <div className="space-y-6">
      {!isManager && (
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Apply for Leave</h2>
          <form onSubmit={handleSubmit} className="mt-4 grid gap-3 md:grid-cols-2">
            <select value={form.leave_type} onChange={(event) => setForm({ ...form, leave_type: event.target.value })} className="rounded-lg border border-slate-200 px-3 py-2">
              <option>Casual Leave</option>
              <option>Sick Leave</option>
              <option>Annual Leave</option>
            </select>
            <input type="number" value={form.balance} onChange={(event) => setForm({ ...form, balance: event.target.value })} placeholder="Balance" className="rounded-lg border border-slate-200 px-3 py-2" />
            <input type="date" value={form.start_date} onChange={(event) => setForm({ ...form, start_date: event.target.value })} className="rounded-lg border border-slate-200 px-3 py-2" />
            <input type="date" value={form.end_date} onChange={(event) => setForm({ ...form, end_date: event.target.value })} className="rounded-lg border border-slate-200 px-3 py-2" />
            <textarea value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} placeholder="Reason" className="md:col-span-2 rounded-lg border border-slate-200 px-3 py-2" />
            <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white">Submit Leave Request</button>
          </form>
        </div>
      )}

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Leave Requests</h2>
        {isLoading ? <p className="mt-4 text-sm text-slate-500">Loading leave requests…</p> : leaves.length === 0 ? <p className="mt-4 text-sm text-slate-500">No leave requests found.</p> : (
          <div className="mt-4 space-y-3">
            {leaves.map((leave: any) => (
              <div key={leave.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-col justify-between gap-2 md:flex-row">
                  <div>
                    <h3 className="font-semibold text-slate-800">{leave.employee_name}</h3>
                    <p className="text-sm text-slate-500">{leave.leave_type} • {leave.start_date} to {leave.end_date}</p>
                    <p className="mt-2 text-sm text-slate-600">{leave.reason}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-brand-50 px-3 py-1 text-sm text-brand-600">{leave.status}</span>
                    {isManager && leave.status === 'Pending' && (
                      <>
                        <button onClick={() => handleDecision(leave.id, 'Approved')} className="rounded bg-emerald-50 px-3 py-1 text-sm text-emerald-600">Approve</button>
                        <button onClick={() => handleDecision(leave.id, 'Rejected')} className="rounded bg-red-50 px-3 py-1 text-sm text-red-600">Reject</button>
                      </>
                    )}
                    {!isManager && leave.status === 'Pending' && (
                      <button onClick={() => handleCancel(leave.id)} className="rounded bg-red-50 px-3 py-1 text-sm text-red-600">Cancel</button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LeavesPage;
