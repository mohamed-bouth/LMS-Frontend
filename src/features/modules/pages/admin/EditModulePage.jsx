import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import Icon from "../../../../components/Icon.jsx";
import Loader from "../../../../components/Loader.jsx";
import ModuleForm, { emptyModuleForm } from "../../components/ModuleForm.jsx";
import {
  deleteModule,
  getModuleDetails,
  publishModule,
  unpublishModule,
  updateModule,
} from "../../services/moduleServices.js";

export default function EditModulePage() {
  const { courseId, moduleId } = useParams();
  const navigate = useNavigate();
  const [values, setValues] = useState(emptyModuleForm);
  const [module, setModule] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setLoading] = useState(true);
  const [isSaving, setSaving] = useState(false);
  const [isWorking, setWorking] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    async function loadModule() {
      setLoading(true);
      setError("");
      try {
        const result = await getModuleDetails(moduleId);
        if (!isCurrent) return;
        setModule(result);
        setValues({
          title: result.title || "",
          description: result.description || "",
          position: String(result.position || 1),
          estimatedDuration: String(result.estimatedDuration || 30),
        });
      } catch (loadError) {
        if (isCurrent) setError(loadError.message || "Unable to load module details.");
      } finally {
        if (isCurrent) setLoading(false);
      }
    }

    loadModule();
    return () => { isCurrent = false; };
  }, [moduleId]);

  function handleChange(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const title = values.title.trim();
    if (!title || Number(values.position) < 1 || Number(values.estimatedDuration) < 1) {
      setError("Enter a title, a positive position, and a valid duration.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const updatedModule = await updateModule(moduleId, {
        title,
        description: values.description.trim(),
        position: Number(values.position),
        estimatedDuration: Number(values.estimatedDuration),
      });
      setModule((current) => ({ ...current, ...updatedModule }));
    } catch (saveError) {
      setError(saveError.message || "Unable to update the module.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleVisibility() {
    setWorking(true);
    setError("");
    try {
      const isPublished = module.status === "published";
      if (isPublished) await unpublishModule(moduleId);
      else await publishModule(moduleId);
      setModule((current) => ({ ...current, status: isPublished ? "draft" : "published" }));
    } catch (actionError) {
      setError(actionError.message || "Unable to change module visibility.");
    } finally {
      setWorking(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      "Permanently delete this module, its resources and uploaded files, quiz, and quiz attempts? Course progress references to it will also be removed.",
    );
    if (!confirmed) return;

    setWorking(true);
    setError("");
    try {
      await deleteModule(moduleId);
      navigate(`/manage/courses/${courseId}/modules`, { replace: true });
    } catch (deleteError) {
      setError(deleteError.message || "Unable to delete this module.");
      setWorking(false);
    }
  }

  if (isLoading) return <div className="flex h-screen items-center justify-center"><Loader /></div>;
  if (!module) return <div className="text-[#182038]"><Link to={`/manage/courses/${courseId}/modules`} className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-[#4f46d9]"><Icon name="arrow" size={17} /> Back to modules</Link><p role="alert" className="rounded-xl border border-[#f1c7ce] bg-[#fff7f8] p-4 text-sm text-[#a33d50]">{error || "Module unavailable."}</p></div>;

  return (
    <div className="mx-auto w-full max-w-[760px] text-[#182038]">
      <Link to={`/manage/courses/${courseId}/modules`} className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-[#4f46d9]"><Icon name="arrow" size={17} /> Back to modules</Link>
      <div className="mb-6">
        <p className="text-[10px] font-bold uppercase tracking-[1.4px] text-[#7770e6]">Course management</p>
        <h1 className="mt-1.5 font-['Poppins'] text-[27px] tracking-[-1px] text-[#202647]">Edit module</h1>
        <p className="mt-1.5 text-[13px] capitalize text-[#858b9b]">Status: {module.status || "draft"}</p>
      </div>
      <ModuleForm
        title="Module details"
        values={values}
        onChange={handleChange}
        onSubmit={handleSubmit}
        error={error}
        isSaving={isSaving}
        submitLabel="Save changes"
        secondaryActions={(
          <>
            <button type="button" disabled={isWorking} onClick={toggleVisibility} className="rounded-lg border border-[#dfe2ea] px-4 py-2.5 text-xs font-semibold text-[#4f46d9] disabled:opacity-50">{isWorking ? "Working…" : module.status === "published" ? "Unpublish" : "Publish"}</button>
            <button type="button" disabled={isWorking} onClick={handleDelete} className="rounded-lg border border-[#f1c7ce] px-4 py-2.5 text-xs font-semibold text-[#a33d50] disabled:opacity-50">Delete permanently</button>
          </>
        )}
      />
    </div>
  );
}
