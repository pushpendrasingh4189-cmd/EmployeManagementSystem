import { useQuery } from 'react-query';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getEmployeeById } from '../services/api';

const EmployeeDetailsPage = () => {
  const { employeeId } = useParams();
  const { user } = useAuth();
  const { data, isLoading } = useQuery(['employee', employeeId], () => getEmployeeById(employeeId as string), { enabled: Boolean(employeeId) });
  const employee = data?.data || {};
  const role = (user?.role || '').toLowerCase();
  const canViewSalary = ['admin', 'hr'].includes(role);

  if (isLoading) return <div className="rounded-2xl bg-white p-6 shadow-sm">Loading employee details…</div>;

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">{employee.first_name} {employee.last_name}</h2>
          <p className="text-sm text-slate-500">{employee.designation || 'Employee'}</p>
        </div>
        <div className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700">{employee.employment_status || 'Active'}</div>
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-brand-50 text-center text-xl leading-[64px] text-brand-600">
              {employee.first_name?.[0] || 'E'}
            </div>
            <div>
              <p className="font-semibold text-slate-900">{employee.email}</p>
              <p className="text-sm text-slate-500">{employee.phone || 'No phone available'}</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div><p className="text-sm text-slate-500">Employee ID</p><p className="font-medium text-slate-900">{employee.employee_id}</p></div>
            <div><p className="text-sm text-slate-500">Department</p><p className="font-medium text-slate-900">{employee.department_name || 'N/A'}</p></div>
            <div><p className="text-sm text-slate-500">Joining Date</p><p className="font-medium text-slate-900">{employee.joining_date || 'N/A'}</p></div>
            <div><p className="text-sm text-slate-500">Salary</p><p className="font-medium text-slate-900">{canViewSalary ? `$${employee.salary || 0}` : 'Restricted'}</p></div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Address</p>
          <p className="mt-1 font-medium text-slate-900">{employee.address || 'Not provided'}</p>
          <p className="mt-4 text-sm text-slate-500">Emergency Contact</p>
          <p className="mt-1 font-medium text-slate-900">{employee.emergency_contact || 'Not provided'}</p>
          <p className="mt-4 text-sm text-slate-500">Gender</p>
          <p className="mt-1 font-medium text-slate-900">{employee.gender || 'N/A'}</p>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetailsPage;
