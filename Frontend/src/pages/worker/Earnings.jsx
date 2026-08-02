import Navbar from '../../components/Navbar';
import './WorkerPages.css';

const TRANSACTIONS = [
  { date:'Jan 22, 2024', service:'AC Installation',  amount:382, status:'settled' },
  { date:'Jan 19, 2024', service:'Panel upgrade',     amount:595, status:'settled' },
  { date:'Jan 18, 2024', service:'Electrical repair', amount:297, status:'settled' },
  { date:'Jan 25, 2024', service:'Solar setup',       amount:680, status:'pending' },
];

export default function Earnings() {
  const total   = TRANSACTIONS.reduce((s,t) => s + t.amount, 0);
  const pending = TRANSACTIONS.filter(t => t.status==='pending').reduce((s,t) => s+t.amount, 0);
  const settled = total - pending;

  return (
    <div className="page-wrapper-cream">
      <Navbar />
      <div className="pt-16">
        <div className="worker-header">
          <div>
            <h1 className="worker-title">Earnings</h1>
            <p className="worker-subtitle">Track your income and payouts</p>
          </div>
        </div>

        {/* Summary cards */}
        <div className="worker-stats-grid cols-3">
          {[
            ['Total earned','₹'+total.toLocaleString('en-IN'),'bg-white border-ink/10'],
            ['Settled','₹'+settled.toLocaleString('en-IN'),'bg-green-50 border-green-200'],
            ['Pending payout','₹'+pending.toLocaleString('en-IN'),'bg-yellow-50 border-yellow-200'],
          ].map(([label,value,cls]) => (
            <div key={label} className={`worker-stat-card ${cls}`}>
              <div className="worker-stat-label" style={{marginTop:0, marginBottom:'8px'}}>{label}</div>
              <div className="worker-stat-val">{value}</div>
            </div>
          ))}
        </div>

        {/* Transactions */}
        <div className="worker-content">
          <h2 className="worker-section-title">Transaction history</h2>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  {['Date','Service','Amount (after 15% fee)','Status'].map(h => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TRANSACTIONS.map((t,i) => (
                  <tr key={i}>
                    <td className="text-muted">{t.date}</td>
                    <td className="font-medium">{t.service}</td>
                    <td className="font-display font-bold text-accent">₹{t.amount}</td>
                    <td>
                      <span className={`worker-item-badge ${
                        t.status==='settled' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>{t.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted mt-4">Payouts are processed every Monday via UPI/bank transfer.</p>
        </div>
      </div>
    </div>
  );
}