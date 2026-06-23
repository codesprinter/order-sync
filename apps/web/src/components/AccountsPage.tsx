import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Edit2, Plus, X } from "lucide-react";
import {
  type Account,
  type AccountInput,
  createAccount,
  fetchAccounts,
  updateAccount
} from "../lib/accounts";

const EMPTY_FORM: AccountInput = {
  name: null,
  phone: null,
  email: null,
  billing_address: null,
  billing_city: null,
  billing_country: null,
  created_date: null,
  last_modified_date: null
};

export function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [formData, setFormData] = useState<AccountInput>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const loadAccounts = useCallback(async () => {
    setIsLoading(true);
    setFetchError("");
    try {
      setAccounts(await fetchAccounts());
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : "Failed to load accounts");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  function openCreate() {
    setEditingAccount(null);
    setFormData(EMPTY_FORM);
    setFormError("");
    setShowForm(true);
  }

  function openEdit(account: Account) {
    setEditingAccount(account);
    setFormData({
      name: account.name,
      phone: account.phone,
      email: account.email,
      billing_address: account.billing_address,
      billing_city: account.billing_city,
      billing_country: account.billing_country,
      created_date: account.created_date,
      last_modified_date: account.last_modified_date
    });
    setFormError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingAccount(null);
  }

  function handleField(field: keyof AccountInput, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value === "" ? null : value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setFormError("");
    try {
      if (editingAccount) {
        const updated = await updateAccount(editingAccount.id, formData);
        setAccounts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      } else {
        const created = await createAccount(formData);
        setAccounts((prev) => [created, ...prev]);
      }
      closeForm();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Operation failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="workspace">
      <header className="topbar">
        <div>
          <p className="eyebrow">Supabase</p>
          <h2>Accounts</h2>
        </div>
        <div className="topbar-actions">
          <button onClick={openCreate} type="button">
            <Plus size={18} />
            New account
          </button>
        </div>
      </header>

      {fetchError && <p className="form-message">{fetchError}</p>}

      {showForm && (
        <div className="panel">
          <div className="panel-heading">
            <h3>{editingAccount ? "Edit account" : "New account"}</h3>
            <button
              aria-label="Close form"
              className="icon-btn"
              onClick={closeForm}
              type="button"
            >
              <X size={18} />
            </button>
          </div>

          <form className="account-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              {editingAccount && (
                <>
                  <label>
                    <span>Salesforce ID</span>
                    <span className="input-shell input-shell--readonly">
                      <code>{editingAccount.salesforce_id ?? "—"}</code>
                    </span>
                  </label>

                  <label>
                    <span>External Key</span>
                    <span className="input-shell input-shell--readonly">
                      <code>{editingAccount.external_key}</code>
                    </span>
                  </label>
                </>
              )}

              <label>
                <span>
                  Name <span className="required-mark">*</span>
                </span>
                <span className="input-shell">
                  <input
                    disabled={isSubmitting}
                    onChange={(e) => handleField("name", e.target.value)}
                    required
                    type="text"
                    value={formData.name ?? ""}
                  />
                </span>
              </label>

              <label>
                <span>Phone</span>
                <span className="input-shell">
                  <input
                    disabled={isSubmitting}
                    onChange={(e) => handleField("phone", e.target.value)}
                    type="tel"
                    value={formData.phone ?? ""}
                  />
                </span>
              </label>

              <label>
                <span>
                  Email <span className="required-mark">*</span>
                </span>
                <span className="input-shell">
                  <input
                    disabled={isSubmitting}
                    onChange={(e) => handleField("email", e.target.value)}
                    required
                    type="email"
                    value={formData.email ?? ""}
                  />
                </span>
              </label>

              <label>
                <span>Billing Address</span>
                <span className="input-shell">
                  <input
                    disabled={isSubmitting}
                    onChange={(e) => handleField("billing_address", e.target.value)}
                    type="text"
                    value={formData.billing_address ?? ""}
                  />
                </span>
              </label>

              <label>
                <span>Billing City</span>
                <span className="input-shell">
                  <input
                    disabled={isSubmitting}
                    onChange={(e) => handleField("billing_city", e.target.value)}
                    type="text"
                    value={formData.billing_city ?? ""}
                  />
                </span>
              </label>

              <label>
                <span>Billing Country</span>
                <span className="input-shell">
                  <input
                    disabled={isSubmitting}
                    onChange={(e) => handleField("billing_country", e.target.value)}
                    type="text"
                    value={formData.billing_country ?? ""}
                  />
                </span>
              </label>
            </div>

            {formError && <p className="form-message">{formError}</p>}

            <div className="form-actions">
              <button disabled={isSubmitting} type="submit">
                {isSubmitting
                  ? "Saving…"
                  : editingAccount
                    ? "Save changes"
                    : "Create account"}
              </button>
              <button
                className="secondary-action"
                disabled={isSubmitting}
                onClick={closeForm}
                type="button"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="panel">
        {isLoading ? (
          <p className="accounts-empty">Loading…</p>
        ) : accounts.length === 0 ? (
          <p className="accounts-empty">No accounts yet. Click "New account" to create one.</p>
        ) : (
          <div className="accounts-table-wrap">
            <table className="accounts-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Salesforce ID</th>
                  <th>External Key</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>City</th>
                  <th>Country</th>
                  <th aria-label="Actions"></th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => (
                  <tr key={account.id}>
                    <td>{account.name ?? "—"}</td>
                    <td>
                      <code>{account.salesforce_id}</code>
                    </td>
                    <td>
                      <code>{account.external_key}</code>
                    </td>
                    <td>{account.phone ?? "—"}</td>
                    <td>{account.email ?? "—"}</td>
                    <td>{account.billing_city ?? "—"}</td>
                    <td>{account.billing_country ?? "—"}</td>
                    <td>
                      <button
                        aria-label={`Edit ${account.name ?? account.salesforce_id}`}
                        className="icon-btn"
                        onClick={() => openEdit(account)}
                        type="button"
                      >
                        <Edit2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
