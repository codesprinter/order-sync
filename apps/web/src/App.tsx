import { Activity, Database, Link2, ShieldCheck } from "lucide-react";
import { SYNC_STATUSES } from "@order-sync/shared";

const statusRows = SYNC_STATUSES.map((status, index) => ({
  id: status,
  label: status.replace("_", " "),
  count: [12, 3, 1, 0][index] ?? 0
}));

export function App() {
  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">Order Sync</p>
          <h1>Salesforce order operations</h1>
        </div>
        <nav aria-label="Main navigation">
          <a href="#dashboard" className="active">Dashboard</a>
          <a href="#orders">Orders</a>
          <a href="#accounts">Accounts</a>
          <a href="#settings">Settings</a>
        </nav>
      </aside>

      <section className="workspace" id="dashboard">
        <header className="topbar">
          <div>
            <p className="eyebrow">Supabase deployment ready</p>
            <h2>Integration control center</h2>
          </div>
          <button type="button">
            <Activity size={18} />
            Sync now
          </button>
        </header>

        <section className="metric-grid" aria-label="Sync metrics">
          <article>
            <Database size={20} />
            <span>Supabase API</span>
            <strong>Edge Function</strong>
          </article>
          <article>
            <ShieldCheck size={20} />
            <span>External access</span>
            <strong>OAuth2 bearer</strong>
          </article>
          <article>
            <Link2 size={20} />
            <span>Salesforce</span>
            <strong>Account, Opportunity, Order</strong>
          </article>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h3>Order sync queue</h3>
            <span>Awaiting table definitions</span>
          </div>
          <div className="status-list">
            {statusRows.map((row) => (
              <div className="status-row" key={row.id}>
                <span>{row.label}</span>
                <strong>{row.count}</strong>
              </div>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}

