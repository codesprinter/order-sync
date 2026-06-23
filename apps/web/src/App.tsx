import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Activity, Database, Link2, LogOut, ShieldCheck } from "lucide-react";
import { SYNC_STATUSES } from "@order-sync/shared";
import { AccountsPage } from "./components/AccountsPage";
import { LoginPage } from "./components/LoginPage";
import { isSupabaseConfigured, supabase } from "./lib/supabase";

type View = "dashboard" | "accounts";

const statusRows = SYNC_STATUSES.map((status, index) => ({
  id: status,
  label: status.replace("_", " "),
  count: [12, 3, 1, 0][index] ?? 0
}));

export function App() {
  const [connectionStatus, setConnectionStatus] = useState(
    isSupabaseConfigured ? "Checking session" : "Missing env values"
  );
  const [session, setSession] = useState<Session | null>(null);
  const [isSessionLoading, setIsSessionLoading] = useState(isSupabaseConfigured);
  const [currentView, setCurrentView] = useState<View>("dashboard");

  useEffect(() => {
    let isMounted = true;

    async function checkSupabaseConnection() {
      if (!supabase) {
        setIsSessionLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.getSession();

      if (isMounted) {
        setSession(data.session);
        setConnectionStatus(error ? "Connection error" : "Connected");
        setIsSessionLoading(false);
      }
    }

    void checkSupabaseConnection();

    const {
      data: { subscription }
    } =
      supabase?.auth.onAuthStateChange((_event, currentSession) => {
        setSession(currentSession);
        setConnectionStatus("Connected");
        setIsSessionLoading(false);
      }) ?? { data: { subscription: null } };

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    await supabase?.auth.signOut();
    setSession(null);
  }

  if (isSessionLoading) {
    return (
      <main className="loading-shell">
        <span>Loading</span>
      </main>
    );
  }

  if (!session) {
    return <LoginPage />;
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">Order Sync</p>
          <h1>Salesforce order operations</h1>
        </div>
        <nav aria-label="Main navigation">
          <a
            className={currentView === "dashboard" ? "active" : ""}
            href="#dashboard"
            onClick={(e) => { e.preventDefault(); setCurrentView("dashboard"); }}
          >
            Dashboard
          </a>
          <a href="#orders">Orders</a>
          <a
            className={currentView === "accounts" ? "active" : ""}
            href="#accounts"
            onClick={(e) => { e.preventDefault(); setCurrentView("accounts"); }}
          >
            Accounts
          </a>
          <a href="#settings">Settings</a>
        </nav>
      </aside>

      {currentView === "accounts" ? (
        <AccountsPage />
      ) : (
      <section className="workspace" id="dashboard">
        <header className="topbar">
          <div>
            <p className="eyebrow">Supabase deployment ready</p>
            <h2>Integration control center</h2>
          </div>
          <div className="topbar-actions">
            <button type="button">
              <Activity size={18} />
              Sync now
            </button>
            <button className="secondary-action" onClick={handleSignOut} type="button">
              <LogOut size={18} />
              Sign out
            </button>
          </div>
        </header>

        <section className="metric-grid" aria-label="Sync metrics">
          <article>
            <Database size={20} />
            <span>Supabase API</span>
            <strong>{connectionStatus}</strong>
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
      )}
    </main>
  );
}
