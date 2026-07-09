import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ems_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const loginUser = async (payload: { email: string; password: string }) => api.post('/login', payload);
export const getMe = async () => api.get('/auth/me');
export const updateProfile = async (payload: unknown) => api.put('/auth/me', payload);
export const changePassword = async (payload: unknown) => api.post('/auth/change-password', payload);
export const getDashboard = async () => api.get('/reports/dashboard');
export const getEmployees = async (params?: Record<string, unknown>) => api.get('/employees', { params });
export const getEmployeeById = async (employeeId: number | string) => api.get(`/employees/${employeeId}`);
export const createEmployee = async (payload: unknown) => api.post('/employees', payload);
export const updateEmployee = async (employeeId: number | string, payload: unknown) => api.put(`/employees/${employeeId}`, payload);
export const deleteEmployee = async (employeeId: number | string) => api.delete(`/employees/${employeeId}`);
export const getMyEmployeeProfile = async () => api.get('/employees/me');
export const getDepartments = async () => api.get('/departments');
export const createDepartment = async (payload: unknown) => api.post('/departments', payload);
export const updateDepartment = async (departmentId: number | string, payload: unknown) => api.put(`/departments/${departmentId}`, payload);
export const deleteDepartment = async (departmentId: number | string) => api.delete(`/departments/${departmentId}`);
export const getAttendance = async () => api.get('/attendance');
export const checkInAttendance = async () => api.post('/attendance/check-in');
export const checkOutAttendance = async () => api.post('/attendance/check-out');
export const updateAttendance = async (attendanceId: number | string, payload: unknown) => api.put(`/attendance/${attendanceId}`, payload);
export const getLeaves = async () => api.get('/leaves');
export const createLeave = async (payload: unknown) => api.post('/leaves', payload);
export const updateLeaveStatus = async (leaveId: number | string, payload: unknown) => api.patch(`/leaves/${leaveId}/decision`, payload);
export const cancelLeave = async (leaveId: number | string) => api.delete(`/leaves/${leaveId}`);
export const getPayroll = async () => api.get('/payroll');
export const getReports = async () => api.get('/reports/reports');
export const getProfile = async () => api.get('/auth/me');

export default api;
