import { useEffect, useState, type FormEvent } from 'react';
import { useQuery } from 'react-query';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { changePassword, getMe, getMyEmployeeProfile, updateProfile } from '../services/api';

const ProfilePage = () => {
  const { user } = useAuth();
  const { data: profileData, refetch: refetchProfile } = useQuery('profile', getMe);
  const { data: employeeData } = useQuery('myEmployee', getMyEmployeeProfile, { retry: false });
  const profile = profileData?.data || {};
  const employee = employeeData?.data || {};
  const [infoForm, setInfoForm] = useState({ full_name: '', email: '', phone: '', address: '', profile_image: '' });
  const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '', confirm_password: '' });

  useEffect(() => {
    setInfoForm({
      full_name: profile.full_name || user?.full_name || '',
      email: profile.email || user?.email || '',
      phone: profile.phone || '',
      address: employee.address || '',
      profile_image: employee.profile_image || '',
    });
  }, [profile, employee, user]);

  const handleProfileSubmit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await updateProfile(infoForm);
      toast.success('Profile updated');
      refetchProfile();
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || 'Unable to update profile');
    }
  };

  const handlePasswordSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      await changePassword({ current_password: passwordForm.current_password, new_password: passwordForm.new_password });
      toast.success('Password changed');
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || 'Unable to change password');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Profile</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-sm text-slate-500">Role</p>
            <p className="mt-1 font-semibold text-slate-900">{profile.role || user?.role}</p>
            <p className="mt-3 text-sm text-slate-500">Department</p>
            <p className="mt-1 font-semibold text-slate-900">{employee.department_name || 'N/A'}</p>
            <p className="mt-3 text-sm text-slate-500">Designation</p>
            <p className="mt-1 font-semibold text-slate-900">{employee.designation || 'N/A'}</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-sm text-slate-500">Email</p>
            <p className="mt-1 font-semibold text-slate-900">{profile.email}</p>
            <p className="mt-3 text-sm text-slate-500">Phone</p>
            <p className="mt-1 font-semibold text-slate-900">{profile.phone || 'N/A'}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Update Profile</h2>
        <form onSubmit={handleProfileSubmit} className="mt-4 grid gap-3 md:grid-cols-2">
          <input value={infoForm.full_name} onChange={(event) => setInfoForm({ ...infoForm, full_name: event.target.value })} placeholder="Full Name" className="rounded-lg border border-slate-200 px-3 py-2" />
          <input value={infoForm.email} onChange={(event) => setInfoForm({ ...infoForm, email: event.target.value })} placeholder="Email" className="rounded-lg border border-slate-200 px-3 py-2" />
          <input value={infoForm.phone} onChange={(event) => setInfoForm({ ...infoForm, phone: event.target.value })} placeholder="Phone" className="rounded-lg border border-slate-200 px-3 py-2" />
          <input value={infoForm.profile_image} onChange={(event) => setInfoForm({ ...infoForm, profile_image: event.target.value })} placeholder="Profile Image URL" className="rounded-lg border border-slate-200 px-3 py-2" />
          <input value={infoForm.address} onChange={(event) => setInfoForm({ ...infoForm, address: event.target.value })} placeholder="Address" className="md:col-span-2 rounded-lg border border-slate-200 px-3 py-2" />
          <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white md:col-span-2">Save Changes</button>
        </form>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Change Password</h2>
        <form onSubmit={handlePasswordSubmit} className="mt-4 grid gap-3 md:grid-cols-2">
          <input type="password" value={passwordForm.current_password} onChange={(event) => setPasswordForm({ ...passwordForm, current_password: event.target.value })} placeholder="Current Password" className="rounded-lg border border-slate-200 px-3 py-2" />
          <input type="password" value={passwordForm.new_password} onChange={(event) => setPasswordForm({ ...passwordForm, new_password: event.target.value })} placeholder="New Password" className="rounded-lg border border-slate-200 px-3 py-2" />
          <input type="password" value={passwordForm.confirm_password} onChange={(event) => setPasswordForm({ ...passwordForm, confirm_password: event.target.value })} placeholder="Confirm Password" className="rounded-lg border border-slate-200 px-3 py-2 md:col-span-2" />
          <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white md:col-span-2">Change Password</button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
