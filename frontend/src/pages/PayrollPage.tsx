import { useQuery } from 'react-query';
import { getPayroll } from '../services/api';

const PayrollPage = () => {
  const { data } = useQuery('payroll', getPayroll);
  const payroll = data?.data || [];

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Payroll</h2>
      <div className="mt-4 space-y-3">
        {payroll.map((entry: any) => (
          <div key={entry.id} className="rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-800">{entry.employee_name}</h3>
                <p className="text-sm text-slate-500">{entry.month}</p>
              </div>
              <p className="text-lg font-semibold text-brand-600">${entry.net_salary}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PayrollPage;
