import { useQuery } from 'react-query';
import { getDepartments } from '../services/api';

const DepartmentsPage = () => {
  const { data } = useQuery('departments', getDepartments);
  const departments = data?.data || [];

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Departments</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {departments.map((department: any) => (
          <div key={department.id} className="rounded-xl border border-slate-200 p-4">
            <h3 className="font-semibold text-slate-800">{department.name}</h3>
            <p className="mt-2 text-sm text-slate-500">{department.description}</p>
            <p className="mt-3 text-sm text-brand-600">Head: {department.head_name}</p>
            <p className="text-sm text-slate-500">Employees: {department.employee_count}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DepartmentsPage;
