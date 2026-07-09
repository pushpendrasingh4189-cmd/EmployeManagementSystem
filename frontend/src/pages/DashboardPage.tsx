import { useQuery } from 'react-query';
import { useAuth } from '../context/AuthContext';
import { getDashboard, getEmployees } from '../services/api';

const DashboardPage = () => {
  const { user } = useAuth();
  const role = (user?.role || '').toLowerCase();
  const { data: dashboardData } = useQuery('dashboard', getDashboard);
  const { data: employeesData } = useQuery('employees-preview', () => getEmployees({ limit: 5 }));

  const summary = dashboardData?.data || {};
  const employees = employeesData?.data || [];

  const cards = role === 'employee'
    ? [
        { label: 'Attendance', value: summary.todays_attendance || 0 },
        { label: 'Pending Leave', value: summary.pending_leaves || 0 },
        { label: 'Approved Leave', value: summary.approved_leaves || 0 },
        { label: 'Late Arrivals', value: summary.late_arrivals || 0 },
      ]
    : [
        { label: 'Total Employees', value: summary.total_employees || 0 },
        { label: 'Active Employees', value: summary.active_employees || 0 },
        { label: 'Departments', value: summary.departments || 0 },
        { label: 'Pending Leave Requests', value: summary.pending_leaves || 0 },
      ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{card.value}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold">Overview</h3>
          <p className="text-sm text-slate-600">Role-based dashboard summary for {role === 'employee' ? 'employees' : role}.</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4"><p className="text-sm text-slate-500">Today’s Attendance</p><p className="mt-2 text-xl font-semibold">{summary.todays_attendance || 0}</p></div>
            <div className="rounded-xl border border-slate-200 p-4"><p className="text-sm text-slate-500">Payroll Summary</p><p className="mt-2 text-xl font-semibold">${summary.payroll_summary || 0}</p></div>
          </div>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold">Recent Employees</h3>
          <div className="space-y-3">
            {employees.slice(0, 5).map((employee: any) => (
              <div key={employee.id} className="rounded-lg border border-slate-200 p-3">
                <p className="font-medium text-slate-800">{employee.first_name} {employee.last_name}</p>
                <p className="text-sm text-slate-500">{employee.designation}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
