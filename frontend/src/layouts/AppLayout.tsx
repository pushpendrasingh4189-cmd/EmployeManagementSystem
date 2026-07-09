import { BadgeDollarSign, BarChart3, Building2, CalendarDays, FileText, LayoutDashboard, LogOut, Settings, UserCircle2, Users } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AppLayout = () => {
  const { user, logout } = useAuth();
  const role = (user?.role || '').toLowerCase();
  const isManager = ['admin', 'hr'].includes(role);

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ...(isManager ? [{ to: '/employees', label: 'Employees', icon: Users }] : []),
    ...(isManager ? [{ to: '/departments', label: 'Departments', icon: Building2 }] : []),
    { to: '/attendance', label: 'Attendance', icon: CalendarDays },
    { to: '/leaves', label: 'Leaves', icon: FileText },
    { to: '/payroll', label: 'Payroll', icon: BadgeDollarSign },
    ...(isManager ? [{ to: '/reports', label: 'Reports', icon: BarChart3 }] : []),
    { to: '/profile', label: 'Profile', icon: UserCircle2 },
    ...(isManager ? [{ to: '/settings', label: 'Settings', icon: Settings }] : []),
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <aside className="w-full bg-slate-900 p-6 text-white lg:w-72">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold">EMS</h1>
            <p className="text-sm text-slate-400">Employee Management System</p>
          </div>
          <nav className="space-y-2">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${isActive ? 'bg-brand-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>
          <button onClick={logout} className="mt-10 flex items-center gap-3 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200">
            <LogOut size={18} />
            Logout
          </button>
        </aside>
        <main className="flex-1 p-4 lg:p-8">
          <header className="mb-6 flex items-center justify-between rounded-2xl bg-white px-4 py-4 shadow-sm">
            <div>
              <p className="text-sm text-slate-500">Welcome back</p>
              <h2 className="text-xl font-semibold text-slate-900">{user?.full_name || 'Admin'}</h2>
            </div>
            <div className="rounded-full bg-brand-50 p-3 text-brand-600">
              <UserCircle2 size={24} />
            </div>
          </header>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
