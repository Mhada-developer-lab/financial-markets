import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import { inviteAccount, resendInvitation, sendAccountPasswordReset, setAccountPermissions, setAccountRole, setAccountStatus, updateManagedProfile } from "../services/rbac";

const staffPermissions = [
  ["courses.manage", "Manage courses"],
  ["signals.manage", "Manage signals"],
  ["books.manage", "Manage books"],
  ["liveClasses.manage", "Manage live classes"],
  ["support.manage", "Manage support"],
];

async function fetchAccounts() {
  const result = await apiRequest("/users");
  return result.users;
}

export default function ManagedAccounts({ mode }) {
  const isAdmin = mode.startsWith("admin");
  const inviteRole = mode === "admin" ? "ceo" : "customer";
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyUid, setBusyUid] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [shareableUrl, setShareableUrl] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [permissions, setPermissions] = useState([]);
  const [inviting, setInviting] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState({});
  const [editingUid, setEditingUid] = useState("");
  const [editForm, setEditForm] = useState({ name: "", phone: "" });
  const [permissionDrafts, setPermissionDrafts] = useState({});

  const loadAccounts = useCallback(async () => {
    try {
      const loadedAccounts = await fetchAccounts();
      setError("");
      setAccounts(loadedAccounts);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load accounts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchAccounts()
      .then((loadedAccounts) => {
        if (active) setAccounts(loadedAccounts);
      })
      .catch((loadError) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load accounts.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const reportError = (actionError, fallback) => {
    setError(actionError instanceof Error ? actionError.message : fallback);
  };

  const submitInvite = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setShareableUrl("");
    setInviting(true);
    try {
      const invitation = await inviteAccount({
        ...form,
        role: inviteRole,
        permissions: isAdmin ? [] : permissions,
      });
      setSuccess(invitation.emailSent ? `Invitation email sent to ${form.email.trim()}.` : `Invitation created for ${form.email.trim()}; copy and share the link below.`);
      setShareableUrl(invitation.invitationUrl || "");
      setForm({ name: "", email: "", phone: "" });
      setPermissions([]);
      await loadAccounts();
    } catch (inviteError) {
      reportError(inviteError, "Unable to send the account invitation.");
    } finally {
      setInviting(false);
    }
  };

  const updateStatus = async (uid, status) => {
    setError("");
    setSuccess("");
    setBusyUid(uid);
    try {
      await setAccountStatus(uid, status);
      setSuccess(`Account status updated to ${status}.`);
      await loadAccounts();
    } catch (statusError) {
      reportError(statusError, "Unable to update account status.");
    } finally {
      setBusyUid("");
    }
  };

  const updateRole = async (uid) => {
    const role = selectedRoles[uid];
    if (!role) return;
    setError("");
    setSuccess("");
    setBusyUid(uid);
    try {
      await setAccountRole(uid, role);
      setSuccess("Account role updated by the system administrator.");
      await loadAccounts();
    } catch (roleError) {
      reportError(roleError, "Unable to update account role.");
    } finally {
      setBusyUid("");
    }
  };

  const resend = async (uid) => {
    setError("");
    setSuccess("");
    setShareableUrl("");
    setBusyUid(uid);
    try {
      const invitation = await resendInvitation(uid);
      setSuccess(invitation.emailSent ? "A fresh password setup link has been emailed." : "A fresh invitation link is ready to share.");
      setShareableUrl(invitation.invitationUrl || "");
    } catch (resendError) {
      reportError(resendError, "Unable to resend the invitation.");
    } finally {
      setBusyUid("");
    }
  };

  const resetPassword = async (uid) => {
    setError("");
    setSuccess("");
    setShareableUrl("");
    setBusyUid(uid);
    try {
      const reset = await sendAccountPasswordReset(uid);
      setSuccess(reset.emailSent ? "A secure password reset link has been emailed." : "A secure password reset link is ready to share.");
      setShareableUrl(reset.resetUrl || "");
    } catch (resetError) {
      reportError(resetError, "Unable to send a password reset email.");
    } finally {
      setBusyUid("");
    }
  };

  const savePermissions = async (uid) => {
    setError("");
    setSuccess("");
    setBusyUid(uid);
    try {
      await setAccountPermissions(uid, permissionDrafts[uid] || []);
      setSuccess("Staff permissions updated.");
      await loadAccounts();
    } catch (permissionError) {
      reportError(permissionError, "Unable to update staff permissions.");
    } finally {
      setBusyUid("");
    }
  };

  const saveProfile = async (event, uid) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusyUid(uid);
    try {
      await updateManagedProfile(uid, editForm.name, editForm.phone);
      setSuccess("Account profile updated.");
      setEditingUid("");
      await loadAccounts();
    } catch (editError) {
      reportError(editError, "Unable to update account information.");
    } finally {
      setBusyUid("");
    }
  };

  const visibleAccounts = accounts
    .filter((account) => isAdmin || (
      account.role === "customer"
      && (mode !== "ceo-staff" || account.permissions?.length > 0)
    ))
    .sort((left, right) => (left.name || "").localeCompare(right.name || ""));

  return (
    <div className="account-management">
      <section className="dashboard-panel">
        <div className="role-panel-heading">
          <div>
            <h2>{inviteRole === "ceo" ? "Create CEO invitation" : "Invite customer or permitted staff"}</h2>
            <p>{isAdmin
              ? inviteRole === "ceo"
                ? "Only the system administrator can create or promote a CEO."
                : "Invite a customer or manage a customer/CEO account. Admin accounts remain protected."
              : "All CEOs share the customer base. Staff retain the customer role with only the permissions selected here."}</p>
          </div>
        </div>
        <form className="invite-form" onSubmit={submitInvite}>
          <label>Full name<input required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
          <label>Email address<input required type="email" maxLength={254} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
          <label>Phone number<input required type="tel" maxLength={30} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
          {!isAdmin && (
            <fieldset className="permission-options">
              <legend>Optional staff permissions</legend>
              {staffPermissions.map(([permission, label]) => (
                <label key={permission}>
                  <input
                    type="checkbox"
                    checked={permissions.includes(permission)}
                    onChange={(event) => setPermissions((selected) => event.target.checked
                      ? [...selected, permission]
                      : selected.filter((item) => item !== permission))}
                  />
                  {label}
                </label>
              ))}
            </fieldset>
          )}
          <button className="role-action-button" type="submit" disabled={inviting}>
            {inviting ? "Sending invitation…" : inviteRole === "ceo" ? "Create and invite CEO" : permissions.length > 0 ? "Invite permitted staff" : "Invite customer"}
          </button>
        </form>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {success && <p className="auth-success" role="status">{success}</p>}
        {shareableUrl && <label className="invite-share-link">Invitation/reset link<input readOnly value={shareableUrl} onFocus={(event) => event.target.select()} /></label>}
      </section>

      <section className="dashboard-panel">
        <div className="role-panel-heading">
          <div><h2>{isAdmin ? "All users and CEOs" : mode === "ceo-staff" ? "Permitted staff accounts" : "Shared customer base"}</h2><p>{visibleAccounts.length} account{visibleAccounts.length === 1 ? "" : "s"}</p></div>
          <button type="button" onClick={() => {
            setLoading(true);
            loadAccounts();
          }}>Refresh</button>
        </div>
        {loading ? <p className="dashboard-data-note">Loading accounts…</p> : error && accounts.length === 0 ? null : (
          <div className="role-table-wrap">
            <table className="dashboard-table">
              <thead><tr><th>Name</th><th>Email</th><th>Role / permissions</th><th>Status</th><th>Profile</th><th>Account actions</th></tr></thead>
              <tbody>{visibleAccounts.map((account) => {
                const nextRole = selectedRoles[account.uid] || account.role;
                const nextPermissions = permissionDrafts[account.uid] || account.permissions || [];
                const manageable = isAdmin ? account.role !== "admin" : account.role === "customer";
                return (
                  <tr key={account.uid}>
                    <td>{account.name || "Unnamed user"}</td>
                    <td>{account.email || "—"}</td>
                    <td>
                      <span>{account.role || "unassigned"}</span>
                      {account.permissions?.length > 0 && <small className="account-permissions">{account.permissions.join(", ")}</small>}
                      {account.role === "customer" && manageable && (
                        <details className="permission-editor">
                          <summary>Manage permissions</summary>
                          {staffPermissions.map(([permission, label]) => (
                            <label key={permission}>
                              <input
                                type="checkbox"
                                checked={nextPermissions.includes(permission)}
                                onChange={(event) => setPermissionDrafts((drafts) => ({
                                  ...drafts,
                                  [account.uid]: event.target.checked
                                    ? [...nextPermissions, permission]
                                    : nextPermissions.filter((item) => item !== permission),
                                }))}
                              />
                              {label}
                            </label>
                          ))}
                          <button className="role-action-button" type="button" disabled={busyUid === account.uid} onClick={() => savePermissions(account.uid)}>Save permissions</button>
                        </details>
                      )}
                      {isAdmin && manageable && (
                        <div className="account-role-controls">
                          <select
                            className="role-select"
                            value={nextRole}
                            onChange={(event) => setSelectedRoles((roles) => ({ ...roles, [account.uid]: event.target.value }))}
                            aria-label={`Set role for ${account.name || account.email}`}
                          >
                            <option value="customer">Customer</option>
                            <option value="ceo">CEO</option>
                          </select>
                          <button className="role-action-button" type="button" disabled={busyUid === account.uid} onClick={() => updateRole(account.uid)}>Apply role</button>
                        </div>
                      )}
                    </td>
                    <td>{account.status || "active"}</td>
                    <td>
                      {manageable ? editingUid === account.uid ? (
                        <form className="account-edit-form" onSubmit={(event) => saveProfile(event, account.uid)}>
                          <input aria-label="Full name" required maxLength={100} value={editForm.name} onChange={(event) => setEditForm({ ...editForm, name: event.target.value })}/>
                          <input aria-label="Phone number" required maxLength={30} value={editForm.phone} onChange={(event) => setEditForm({ ...editForm, phone: event.target.value })}/>
                          <button className="role-action-button" type="submit" disabled={busyUid === account.uid}>Save</button>
                          <button className="role-action-button" type="button" onClick={() => setEditingUid("")}>Cancel</button>
                        </form>
                      ) : (
                        <button className="role-action-button" type="button" onClick={() => {
                          setEditingUid(account.uid);
                          setEditForm({ name: account.name || "", phone: account.phone || "" });
                        }}>Edit</button>
                      ) : "Protected"}
                    </td>
                    <td>
                      {manageable ? (
                        <div className="account-actions">
                          <select
                            className="role-select"
                            value={account.status || "active"}
                            disabled={busyUid === account.uid}
                            onChange={(event) => updateStatus(account.uid, event.target.value)}
                            aria-label={`Set status for ${account.name || account.email}`}
                          >
                            <option value="active">Active</option>
                            <option value="suspended">Suspended</option>
                            <option value="deactivated">Deactivated</option>
                          </select>
                          {account.invitationPending && <button className="role-action-button" type="button" disabled={busyUid === account.uid} onClick={() => resend(account.uid)}>Resend invite</button>}
                          {!account.invitationPending && <button className="role-action-button" type="button" disabled={busyUid === account.uid} onClick={() => resetPassword(account.uid)}>Reset access</button>}
                        </div>
                      ) : <span className="dashboard-data-note">Protected</span>}
                    </td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        )}
        {error && accounts.length > 0 && <p className="auth-error" role="alert">{error}</p>}
      </section>
    </div>
  );
}
