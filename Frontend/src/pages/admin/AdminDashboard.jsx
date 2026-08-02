import './AdminPages.css';

export default function AdminDashboard() {
  return (
    <section className="cc-admin-content pt-8">
      <h1 className="cc-admin-title" style={{ marginTop: '32px' }}>Analytics</h1>
      
      {/* CHARTS GRID */}
      <div className="cc-charts-grid">
        <div className="cc-chart-card">
          <h3 className="cc-chart-header">User Registrations</h3>
          <div className="cc-mock-line-chart"></div>
        </div>

        <div className="cc-chart-card">
          <h3 className="cc-chart-header">Worker Activity</h3>
          <div className="cc-mock-bar-chart">
            {[40, 70, 45, 90, 60, 80, 50].map((h, i) => (
              <div key={i} className="cc-mock-bar" style={{ height: `${h}%` }}></div>
            ))}
          </div>
        </div>
      </div>

      {/* STATS ROW */}
      <div className="cc-admin-stats-row">
        <div className="cc-admin-stat-card">
          <div className="cc-stat-info">
            <span className="cc-stat-label">Worker activity</span>
            <span className="cc-stat-value">1,260</span>
          </div>
          <div className="cc-stat-icon">📈</div>
        </div>
        
        <div className="cc-admin-stat-card">
          <div className="cc-stat-info">
            <span className="cc-stat-label">Revenue</span>
            <span className="cc-stat-value">₹3,35,50k</span>
          </div>
          <div className="cc-stat-icon">💰</div>
        </div>
        
        <div className="cc-admin-stat-card">
          <div className="cc-stat-info">
            <span className="cc-stat-label">Total Users</span>
            <span className="cc-stat-value">8,450</span>
          </div>
          <div className="cc-stat-icon">👥</div>
        </div>
      </div>
    </section>
  );
}