import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import Icon from "../../../../components/Icon.jsx";
import ModuleForm, { emptyModuleForm } from "../../components/ModuleForm.jsx";
import { createModule } from "../../services/moduleServices.js";

export default function CreateModulePage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [values, setValues] = useState(emptyModuleForm);
  const [error, setError] = useState("");
  const [isSaving, setSaving] = useState(false);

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
      const module = await createModule(courseId, {
        title,
        description: values.description.trim(),
        position: Number(values.position),
        estimatedDuration: Number(values.estimatedDuration),
      });
      const moduleId = module?._id || module?.id;
      if (moduleId) navigate(`/manage/courses/${courseId}/modules/${moduleId}/edit`, { replace: true });
      else navigate(`/manage/courses/${courseId}/modules`, { replace: true });
    } catch (saveError) {
      setError(saveError.message || "Unable to create the module.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[760px] text-[#182038]">
      <Link to={`/manage/courses/${courseId}/modules`} className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-[#4f46d9]"><Icon name="arrow" size={17} /> Back to modules</Link>
      <div className="mb-6">
        <p className="text-[10px] font-bold uppercase tracking-[1.4px] text-[#7770e6]">Course management</p>
        <h1 className="mt-1.5 font-['Poppins'] text-[27px] tracking-[-1px] text-[#202647]">Create module</h1>
        <p className="mt-1.5 text-[13px] text-[#858b9b]">A new module starts as a draft. You can edit or publish it next.</p>
      </div>
      <ModuleForm title="Module details" values={values} onChange={handleChange} onSubmit={handleSubmit} error={error} isSaving={isSaving} submitLabel="Create module" />
    </div>
  );
}
