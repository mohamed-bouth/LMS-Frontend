import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import Loader from "../../../../components/Loader.jsx";
import {
  deleteModule,
  getPublicModulesOnCourse,
  publishModule,
  unpublishModule,
} from "../../services/moduleServices.js";

function getModuleId(module) {
  return module._id || module.id;
}

export default function ModulesPage() {
  const { courseId } = useParams();
  const [modules, setModules] = useState([]);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyModuleId, setBusyModuleId] = useState("");

  useEffect(() => {
    let isCurrent = true;

    async function loadModules() {
      setLoading(true);
      setError("");
      try {
        const result = await getPublicModulesOnCourse(courseId);
        if (isCurrent) setModules(result);
      } catch (loadError) {
        if (isCurrent) setError(loadError.message || "Unable to load modules.");
      } finally {
        if (isCurrent) setLoading(false);
      }
    }

    loadModules();
    return () => { isCurrent = false; };
  }, [courseId]);

  async function changeVisibility(module) {
    const moduleId = getModuleId(module);
    setBusyModuleId(moduleId);
    setError("");
    try {
      if (module.status === "published") {
        await unpublishModule(moduleId);
        setModules((current) => current.map((item) => getModuleId(item) === moduleId ? { ...item, status: "draft" } : item));
      } else {
        await publishModule(moduleId);
        setModules((current) => current.map((item) => getModuleId(item) === moduleId ? { ...item, status: "published" } : item));
      }
    } catch (actionError) {
      setError(actionError.message || "Unable to change module visibility.");
    } finally {
      setBusyModuleId("");
    }
  }

  async function removeModule(module) {
    const moduleId = getModuleId(module);
    const confirmed = window.confirm(
      "Permanently delete this module, its resources and uploaded files, quiz, and quiz attempts? Course progress references to it will also be removed.",
    );
    if (!confirmed) return;

    setBusyModuleId(moduleId);
    setError("");
    try {
      await deleteModule(moduleId);
      setModules((current) => current.filter((item) => getModuleId(item) !== moduleId));
    } catch (deleteError) {
      setError(deleteError.message || "Unable to delete this module.");
    } finally {
      setBusyModuleId("");
    }
  }

  return (
    <div className="text-[#182038]">
      <Link to={`/manage/courses/${courseId}`} className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-[#4f46d9]">← Back to course</Link>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[1.4px] text-[#7770e6]">Course management</p>
          <h1 className="mt-1.5 font-['Poppins'] text-[27px] tracking-[-1px] text-[#202647]">Manage modules</h1>
          <p className="mt-1.5 text-[13px] text-[#858b9b]">Create, edit, publish, and remove course modules.</p>
        </div>
        <Link to={`/manage/courses/${courseId}/modules/new`} className="inline-flex h-10 items-center rounded-[9px] bg-[#4f46d9] px-4 text-xs font-semibold text-white">Add module</Link>
      </div>

      {error && <p className="mb-4 rounded-lg border border-[#f1c7ce] bg-[#fff7f8] p-3 text-sm text-[#a33d50]" role="alert">{error}</p>}
      {isLoading ? <div className="flex justify-center py-16"><Loader /></div> : modules.length === 0 ? (
        <section className="rounded-xl border border-[#e7e8ef] bg-white px-6 py-16 text-center">
          <h2 className="text-base font-semibold text-[#30364d]">No published modules</h2>
          <p className="mt-2 text-sm text-[#697188]">Create a module to start building this course.</p>
        </section>
      ) : (
        <ol className="space-y-3">
          {modules.map((module, index) => {
            const moduleId = getModuleId(module);
            const isBusy = busyModuleId === moduleId;
            return <li key={moduleId || index} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e7e8ef] bg-white p-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#eeedff] text-xs font-bold text-[#4f46d9]">{module.position || index + 1}</span>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-[#30364d]">{module.title || `Module ${index + 1}`}</h2>
                  {module.description && <p className="mt-1 text-xs text-[#6f7589]">{module.description}</p>}
                  <p className="mt-1 text-[10px] capitalize text-[#858b9b]">{module.status || "published"}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to={`/manage/courses/${courseId}/modules/${moduleId}/edit`} className="rounded-lg border border-[#dfe2ea] px-3 py-2 text-[10px] font-semibold text-[#4f46d9]">Edit</Link>
                <button type="button" disabled={isBusy} onClick={() => changeVisibility(module)} className="rounded-lg border border-[#dfe2ea] px-3 py-2 text-[10px] font-semibold text-[#4f46d9] disabled:opacity-50">{isBusy ? "Saving…" : module.status === "published" ? "Unpublish" : "Publish"}</button>
                <button type="button" disabled={isBusy} onClick={() => removeModule(module)} className="rounded-lg border border-[#f1c7ce] px-3 py-2 text-[10px] font-semibold text-[#a33d50] disabled:opacity-50">{isBusy ? "Working…" : "Delete"}</button>
              </div>
            </li>;
          })}
        </ol>
      )}
      <p className="mt-4 text-xs text-[#858b9b]">The API returns published modules in this list. Newly created drafts open directly for editing.</p>
    </div>
  );
}
