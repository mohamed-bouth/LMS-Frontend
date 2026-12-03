export const emptyModuleForm = {
  title: "",
  description: "",
  position: "1",
  estimatedDuration: "30",
};

export default function ModuleForm({
  title,
  values,
  onChange,
  onSubmit,
  error,
  isSaving,
  submitLabel,
  secondaryActions,
}) {
  return (
    <form onSubmit={onSubmit} noValidate className="rounded-xl border border-[#e7e8ef] bg-white p-5 shadow-[0_8px_24px_rgba(30,34,65,0.05)] sm:p-7">
      <h2 className="mb-5 text-[15px] font-semibold text-[#30364d]">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-xs font-medium text-[#697188] sm:col-span-2">Title
          <input name="title" required value={values.title} onChange={onChange} className="rounded-lg border border-[#dfe2ea] px-3 py-2.5 text-sm text-[#30364d]" />
        </label>
        <label className="grid gap-1.5 text-xs font-medium text-[#697188] sm:col-span-2">Description
          <textarea name="description" rows="4" value={values.description} onChange={onChange} className="rounded-lg border border-[#dfe2ea] px-3 py-2.5 text-sm text-[#30364d]" />
        </label>
        <label className="grid gap-1.5 text-xs font-medium text-[#697188]">Position
          <input name="position" type="number" min="1" required value={values.position} onChange={onChange} className="rounded-lg border border-[#dfe2ea] px-3 py-2.5 text-sm text-[#30364d]" />
        </label>
        <label className="grid gap-1.5 text-xs font-medium text-[#697188]">Estimated duration (minutes)
          <input name="estimatedDuration" type="number" min="1" required value={values.estimatedDuration} onChange={onChange} className="rounded-lg border border-[#dfe2ea] px-3 py-2.5 text-sm text-[#30364d]" />
        </label>
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-[#a33d50]">{error}</p>}
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="submit" disabled={isSaving} className="rounded-lg bg-[#4f46d9] px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50">{isSaving ? "Saving…" : submitLabel}</button>
        {secondaryActions}
      </div>
    </form>
  );
}
