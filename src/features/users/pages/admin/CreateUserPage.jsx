import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import Icon from "../../../../components/Icon.jsx";
import { createAdminUser } from "../../services/userService.js";

const initialForm = { name: "", email: "", password: "", role: "learner", accountStatus: "active" };

export default function CreateUserPage() {
  const [form, setForm] = useState(initialForm);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const {
    mutate: createUser,
    error,
    isPending: isSaving,
  } = useMutation({
    mutationFn: createAdminUser,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["users", "admin"] });
      navigate("/manage/users", { replace: true });
    },
  });

  function handleSubmit(event) {
    event.preventDefault();
    createUser({
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
    });
  }

  return (
    <div className="mx-auto max-w-4xl text-[#182038]">
      <div className="mb-6">
        <Link to="/manage/users" className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-[#626a80] transition hover:text-[#4f46d9]"><Icon name="arrow" size={16} /> Back to users</Link>
        <p className="text-[10px] font-bold uppercase tracking-[1.4px] text-[#7770e6]">Administration</p>
        <h1 className="mt-1.5 font-['Poppins'] text-[27px] tracking-[-1px] text-[#202647]">Create user</h1>
        <p className="mt-1.5 text-[13px] text-[#858b9b]">Add an account and choose its role and access status.</p>
      </div>

      <form className="rounded-xl border border-[#e7e8ef] bg-white p-5 shadow-[0_8px_24px_rgba(30,34,65,0.05)] sm:p-7" onSubmit={handleSubmit}>
        <h2 className="mb-5 text-sm font-semibold text-[#30364d]">Account information</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-xs font-medium text-[#596077]">Full name<input autoComplete="name" className="mt-1.5 h-11 w-full rounded-lg border border-[#dfe2ea] px-3 text-sm outline-none focus:border-[#7770e6]" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
          <label className="text-xs font-medium text-[#596077]">Email address<input autoComplete="email" className="mt-1.5 h-11 w-full rounded-lg border border-[#dfe2ea] px-3 text-sm outline-none focus:border-[#7770e6]" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
          <label className="text-xs font-medium text-[#596077]">Temporary password<input autoComplete="new-password" className="mt-1.5 h-11 w-full rounded-lg border border-[#dfe2ea] px-3 text-sm outline-none focus:border-[#7770e6]" type="password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
          <label className="text-xs font-medium text-[#596077]">Role<select className="mt-1.5 h-11 w-full rounded-lg border border-[#dfe2ea] bg-white px-3 text-sm capitalize outline-none focus:border-[#7770e6]" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}><option value="learner">Learner</option><option value="trainer">Trainer</option><option value="admin">Admin</option></select></label>
          <label className="text-xs font-medium text-[#596077]">Account status<select className="mt-1.5 h-11 w-full rounded-lg border border-[#dfe2ea] bg-white px-3 text-sm capitalize outline-none focus:border-[#7770e6]" value={form.accountStatus} onChange={(event) => setForm({ ...form, accountStatus: event.target.value })}><option value="active">Active</option><option value="suspended">Suspended</option></select></label>
        </div>
        {error && <p className="mt-5 rounded-lg border border-[#f1c7ce] bg-[#fff7f8] px-4 py-3 text-sm font-medium text-[#a33d50]" role="alert">{error.message || "Unable to create this user."}</p>}
        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#eeeef3] pt-5 sm:flex-row sm:justify-end">
          <Link to="/manage/users" className="inline-flex h-10 items-center justify-center rounded-[9px] border border-[#dfe2ea] px-4 text-xs font-semibold text-[#596077] transition hover:bg-[#f8f8fc]">Cancel</Link>
          <button className="inline-flex h-10 items-center justify-center gap-2 rounded-[9px] bg-[#4f46d9] px-4 text-xs font-semibold text-white transition hover:bg-[#4139c3] disabled:opacity-50" type="submit" disabled={isSaving}><Icon name="plus" size={16} />{isSaving ? "Creating…" : "Create user"}</button>
        </div>
      </form>
    </div>
  );
}
