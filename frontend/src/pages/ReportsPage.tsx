import { useQuery } from 'react-query';
import { getReports } from '../services/api';

const ReportsPage = () => {
  const { data } = useQuery('reports', getReports);
  const reports = data?.data || {};

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Reports</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Object.entries(reports).map(([label, value]) => (
          <div key={label} className="rounded-xl border border-slate-200 p-4">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{String(value)}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportsPage;
