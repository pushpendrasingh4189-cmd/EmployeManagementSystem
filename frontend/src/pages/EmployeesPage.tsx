import { useState, type FormEvent } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { createEmployee, deleteEmployee, getDepartments, getEmployees, updateEmployee } from '../services/api';

const emptyForm = {
  employee_id: '',
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  gender: 'Female',
  address: '',
  department_id: '',
  designation: '',
  salary: '0',
  joining_date: '',
  employment_status: 'Active',
  emergency_contact: '',
  profile_image: '',
};

const EmployeesPage = () => {
  const { user } = useAuth();
  const isManager = ['admin', 'hr'].includes((user?.role || '').toLowerCase());
  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const limit = 8;

  const { data: employeeData, isLoading, refetch } = useQuery(
    ['employees', search, departmentId, page],
    () => getEmployees({ q: search || undefined, department_id: departmentId || undefined, skip: (page - 1) * limit, limit }),
    { keepPreviousData: true },
  );
  const { data: departmentsData } = useQuery('departments', getDepartments);

  const employees = employeeData?.data || [];
  const departments = departmentsData?.data || [];

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.employee_id || !form.first_name || !form.last_name || !form.email || !form.department_id) {
      toast.error('Please fill all required fields.');
      return;
    }

    const payload = {
      ...form,
      department_id: Number(form.department_id),
      salary: Number(form.salary || 0),
    };

    try {
      if (editingId) {
        await updateEmployee(editingId, payload);
        toast.success('Employee updated successfully');
      } else {
        await createEmployee(payload);
        toast.success('Employee created successfully');
      }
      resetForm();
      refetch();
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || 'Unable to save employee');
    }
  };

  const handleDelete = async (employeeId: number) => {
    if (!window.confirm('Delete this employee?')) return;
    try {
      await deleteEmployee(employeeId);
      toast.success('Employee deleted');
      refetch();
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || 'Unable to delete employee');
    }
  };

  const startEdit = (employee: any) => {
    setEditingId(employee.id);
    setForm({
      employee_id: employee.employee_id || '',
      first_name: employee.first_name || '',
      last_name: employee.last_name || '',
      email: employee.email || '',
      phone: employee.phone || '',
      gender: employee.gender || 'Female',
      address: employee.address || '',
      department_id: employee.department_id?.toString() || '',
      designation: employee.designation || '',
      salary: employee.salary?.toString() || '0',
      joining_date: employee.joining_date || '',
      employment_status: employee.employment_status || 'Active',
      emergency_contact: employee.emergency_contact || '',
      profile_image: employee.profile_image || '',
    });
    setShowForm(true);
  };

  if (!isManager) {
    return <div className="rounded-2xl bg-white p-6 shadow-sm">You do not have access to employee management.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Employees</h2>
            <p className="text-sm text-slate-500">Search, filter, and manage employee records.</p>
          </div>
          <button onClick={() => { setShowForm(true); setEditingId(null); setForm(emptyForm); }} className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white">
            Add Employee
          </button>
        </div>

        <div className="mb-4 flex flex-col gap-3 md:flex-row">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or email" className="rounded-lg border border-slate-200 px-3 py-2" />
          <select value={departmentId} onChange={(event) => setDepartmentId(event.target.value)} className="rounded-lg border border-slate-200 px-3 py-2">
            <option value="">All departments</option>
            {departments.map((department: any) => <option key={department.id} value={department.id}>{department.name}</option>)}
          </select>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="mb-6 grid gap-3 rounded-xl border border-slate-200 p-4 md:grid-cols-2">
            <input required value={form.employee_id} onChange={(event) => setForm({ ...form, employee_id: event.target.value })} placeholder="Employee ID" className="rounded-lg border border-slate-200 px-3 py-2" />
            <input required value={form.first_name} onChange={(event) => setForm({ ...form, first_name: event.target.value })} placeholder="First Name" className="rounded-lg border border-slate-200 px-3 py-2" />
            <input required value={form.last_name} onChange={(event) => setForm({ ...form, last_name: event.target.value })} placeholder="Last Name" className="rounded-lg border border-slate-200 px-3 py-2" />
            <input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="Email" className="rounded-lg border border-slate-200 px-3 py-2" />
            <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Phone" className="rounded-lg border border-slate-200 px-3 py-2" />
            <select value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })} className="rounded-lg border border-slate-200 px-3 py-2">
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
            <select value={form.department_id} onChange={(event) => setForm({ ...form, department_id: event.target.value })} className="rounded-lg border border-slate-200 px-3 py-2">
              <option value="">Select Department</option>
              {departments.map((department: any) => <option key={department.id} value={department.id}>{department.name}</option>)}
            </select>
            <input value={form.designation} onChange={(event) => setForm({ ...form, designation: event.target.value })} placeholder="Designation" className="rounded-lg border border-slate-200 px-3 py-2" />
            <input value={form.salary} onChange={(event) => setForm({ ...form, salary: event.target.value })} placeholder="Salary" className="rounded-lg border border-slate-200 px-3 py-2" />
            <input type="date" value={form.joining_date} onChange={(event) => setForm({ ...form, joining_date: event.target.value })} className="rounded-lg border border-slate-200 px-3 py-2" />
            <input value={form.emergency_contact} onChange={(event) => setForm({ ...form, emergency_contact: event.target.value })} placeholder="Emergency Contact" className="rounded-lg border border-slate-200 px-3 py-2" />
            <input value={form.profile_image} onChange={(event) => setForm({ ...form, profile_image: event.target.value })} placeholder="Profile Image URL" className="rounded-lg border border-slate-200 px-3 py-2" />
            <input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} placeholder="Address" className="rounded-lg border border-slate-200 px-3 py-2 md:col-span-2" />
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white">{editingId ? 'Update Employee' : 'Create Employee'}</button>
              <button type="button" onClick={resetForm} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Cancel</button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          {isLoading ? <p className="text-sm text-slate-500">Loading employees…</p> : employees.length === 0 ? <p className="text-sm text-slate-500">No employees found.</p> : (
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b text-left text-slate-500">
                  <th className="py-3">Name</th>
                  <th className="py-3">Email</th>
                  <th className="py-3">Department</th>
                  <th className="py-3">Status</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((employee: any) => (
                  <tr key={employee.id} className="border-b text-slate-700">
                    <td className="py-3"><Link to={`/employees/${employee.id}`} className="font-medium text-brand-600">{employee.first_name} {employee.last_name}</Link></td>
                    <td className="py-3">{employee.email}</td>
                    <td className="py-3">{employee.department_name}</td>
                    <td className="py-3">{employee.employment_status}</td>
                    <td className="py-3 flex gap-2">
                      <button onClick={() => startEdit(employee)} className="rounded bg-slate-100 px-2 py-1 text-xs">Edit</button>
                      <button onClick={() => handleDelete(employee.id)} className="rounded bg-red-50 px-2 py-1 text-xs text-red-600">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="mt-4 flex justify-between text-sm">
          <button disabled={page === 1} onClick={() => setPage(page - 1)} className="rounded border px-3 py-1 disabled:opacity-50">Previous</button>
          <span className="text-slate-500">Page {page}</span>
          <button onClick={() => setPage(page + 1)} className="rounded border px-3 py-1">Next</button>
        </div>
      </div>
    </div>
  );
};

export default EmployeesPage;
