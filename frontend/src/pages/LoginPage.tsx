import { useForm } from 'react-hook-form';
import { Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

type FormValues = {
  email: string;
  password: string;
};

const LoginPage = () => {
  const { login, token } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit } = useForm<FormValues>();

  if (token) return <Navigate to="/dashboard" replace />;

  const onSubmit = async (values: FormValues) => {
    try {
      await login(values.email, values.password);
      toast.success('Logged in successfully');
      navigate('/dashboard');
    } catch {
      toast.error('Invalid credentials');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <h1 className="text-3xl font-semibold text-slate-900">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-500">Sign in to your employee dashboard.</p>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="mb-1 block text-sm text-slate-700">Email</label>
            <input className="w-full rounded-lg border border-slate-200 px-3 py-2" defaultValue="admin@ems.com" {...register('email')} />
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-700">Password</label>
            <input type="password" className="w-full rounded-lg border border-slate-200 px-3 py-2" defaultValue="Admin@123" {...register('password')} />
          </div>
          <button type="submit" className="w-full rounded-lg bg-brand-600 px-4 py-2 font-medium text-white">Sign in</button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
