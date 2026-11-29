import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import Icon from "../../../../components/Icon.jsx";
import Loader from "../../../../components/Loader.jsx";
import { getAdminUsers, updateAdminUser } from "../../services/userService.js";

function formatDate(date) {
  if (!date) return "—";
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime()) ? "—" : parsedDate.toLocaleDateString();
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(false);
  const [busyUserId, setBusyUserId] = useState("");
  const [roleDrafts, setRoleDrafts] = useState({});

  const filteredUsers = useMemo(() => users.filter((user) =>
    `${user.name || ""} ${user.email || ""} ${user.role || ""} ${user.accountStatus || ""}`
      .toLowerCase().includes(search.toLowerCase()),
  ), [users, search]);

  useEffect(() => {
    async function fetchUsers() {
      setLoading(true);
      setError("");
      try {
        const result = await getAdminUsers();
        setUsers(result);
      } catch (fetchError) {
        setError(fetchError.message || "Unable to load users.");
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, [refresh]);

  async function handleStatusChange(user) {
    const userId = user._id || user.id;
    const accountStatus = user.accountStatus === "active" ? "suspended" : "active";
    setBusyUserId(userId);
    setError("");
    try {
      const updatedUser = await updateAdminUser(userId, { accountStatus });
      setUsers((current) => current.map((item) => (item._id || item.id) === userId ? { ...item, ...updatedUser, accountStatus } : item));
    } catch (updateError) {
      setError(updateError.message || "Unable to update this user's status.");
    } finally {
      setBusyUserId("");
    }
  }

  async function handleRoleChange(user) {
    const userId = user._id || user.id;
    const role = roleDrafts[userId];
    if (!role || role === user.role) return;
    setBusyUserId(userId);
    setError("");
    try {
      const updatedUser = await updateAdminUser(userId, { role });
      setUsers((current) => current.map((item) => (item._id || item.id) === userId ? { ...item, ...updatedUser, role } : item));
      setRoleDrafts((current) => { const next = { ...current }; delete next[userId]; return next; });
    } catch (updateError) {
      setError(updateError.message || "Unable to update this user's role.");
    } finally {
      setBusyUserId("");
    }
  }

  if (isLoading) return <div className="flex h-screen items-center justify-center"><Loader /></div>;

  return (
    <div className="text-[#182038]">
      <div className="mb-6">
        <p className="text-[10px] font-bold uppercase tracking-[1.4px] text-[#7770e6]">Administration</p>
        <h1 className="mt-1.5 font-['Poppins'] text-[27px] tracking-[-1px] text-[#202647]">Users Management</h1>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <p className="mt-1.5 text-[13px] text-[#858b9b]">Review users and manage their access.</p>
          <Link to="new" className="inline-flex items-center justify-center gap-2 rounded-[9px] bg-[#4f46d9] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#4139c3]">
            <Icon name="plus" size={17} /> Add user
          </Link>
        </div>
      </div>

      {error && <div className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-[#f1c7ce] bg-[#fff7f8] px-4 py-3" role="alert"><p className="text-sm font-semibold text-[#a33d50]">{error}</p><button className="text-xs font-semibold text-[#4f46d9]" type="button" onClick={() => setRefresh((current) => !current)}>Retry</button></div>}

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex h-11 max-w-[380px] flex-1 items-center gap-2 rounded-[10px] border border-[#dfe2ea] bg-white px-3.5 text-[#9298a9]"><Icon name="search" size={17} /><input className="min-w-0 flex-1 border-0 bg-transparent text-sm outline-none" type="search" placeholder="Search users..." value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <span className="text-[11px] text-[#8c92a3]"><strong className="text-[#4f566b]">{filteredUsers.length}</strong> {filteredUsers.length === 1 ? "user" : "users"}</span>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="rounded-xl border border-[#e7e8ef] bg-white px-6 py-16 text-center"><h2 className="text-base font-semibold text-[#30364d]">No users found</h2><p className="mt-2 text-sm text-[#697188]">{search ? "There are no users matching your search." : "Add a user to get started."}</p></div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#e7e8ef] bg-white shadow-[0_8px_24px_rgba(30,34,65,0.05)]">
          <div className="overflow-x-auto"><table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="bg-[#f8f8fc]"><tr className="border-b border-[#e7e8ef] text-[10px] font-bold uppercase tracking-[1px] text-[#858b9b]"><th className="px-5 py-4">User</th><th className="px-5 py-4">Role</th><th className="px-5 py-4">Account status</th><th className="px-5 py-4">Created</th><th className="px-5 py-4 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-[#eeeef3]">{filteredUsers.map((user) => {
              const userId = user._id || user.id;
              const isActive = user.accountStatus === "active";
              const isBusy = busyUserId === userId;
              return <tr className="transition-colors hover:bg-[#fbfbfe]" key={userId}>
                <td className="px-5 py-4"><p className="text-sm font-semibold text-[#30364d]">{user.name || "Unnamed user"}</p><p className="mt-1 text-[11px] text-[#858b9b]">{user.email}</p></td>
                <td className="px-5 py-4"><select aria-label={`Role for ${user.name || user.email}`} className="rounded-lg border border-[#dfe2ea] bg-white px-2.5 py-2 text-xs capitalize text-[#596077] outline-none focus:border-[#7770e6]" value={roleDrafts[userId] ?? user.role ?? "learner"} disabled={isBusy} onChange={(event) => setRoleDrafts((current) => ({ ...current, [userId]: event.target.value }))}><option value="learner">Learner</option><option value="trainer">Trainer</option><option value="admin">Admin</option></select>{roleDrafts[userId] && roleDrafts[userId] !== user.role && <button className="ml-2 rounded-lg border border-[#e1e2ec] px-2.5 py-2 text-[10px] font-semibold text-[#4f46d9] disabled:opacity-50" type="button" disabled={isBusy} onClick={() => handleRoleChange(user)}>{isBusy ? "Saving…" : "Save role"}</button>}</td>
                <td className="px-5 py-4"><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${isActive ? "bg-[#e3f7f0] text-[#26966f]" : "bg-[#fff0d8] text-[#9a671e]"}`}><span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-[#26966f]" : "bg-[#d49a38]"}`} />{user.accountStatus || "unknown"}</span></td>
                <td className="px-5 py-4 text-xs text-[#596077]">{formatDate(user.createdAt)}</td>
                <td className="px-5 py-4 text-right"><button className={`rounded-lg border px-3 py-2 text-[10px] font-semibold transition disabled:opacity-50 ${isActive ? "border-[#f0d6db] text-[#a33d50] hover:bg-[#fff4f6]" : "border-[#cbe9dc] text-[#23825f] hover:bg-[#f0faf5]"}`} type="button" disabled={isBusy} onClick={() => handleStatusChange(user)}>{isBusy ? "Saving…" : isActive ? "Suspend" : "Activate"}</button></td>
              </tr>;
            })}</tbody>
          </table></div>
          <div className="flex items-center justify-between border-t border-[#eeeef3] bg-[#fcfcfe] px-5 py-3 text-[10px] text-[#9298a9]"><span>Showing {filteredUsers.length} {filteredUsers.length === 1 ? "user" : "users"}</span><span>Scroll horizontally to see all columns</span></div>
        </div>
      )}
    </div>
  );
}
