import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router";
import Icon from "../../../../components/Icon.jsx";
import ModuleForm, { emptyModuleForm } from "../../components/ModuleForm.jsx";
import { createModule } from "../../services/moduleServices.js";

export default function CreateModulePage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [values, setValues] = useState(emptyModuleForm);
  const [validationError, setValidationError] = useState("");
  const {
    mutate: submitModule,
    error,
    isPending: isSaving,
  } = useMutation({
    mutationFn: (moduleData) => createModule(courseId, moduleData),
    onSuccess: async (module) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["modules", "course", courseId] }),
        queryClient.invalidateQueries({ queryKey: ["modules", "public", courseId] }),
      ]);
      const moduleId = module?._id || module?.id;
      if (moduleId) navigate(`/manage/courses/${courseId}/modules/${moduleId}/edit`, { replace: true });
      else navigate(`/manage/courses/${courseId}/modules`, { replace: true });
    },
  });

  function handleChange(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
    setValidationError("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    const title = values.title.trim();
    if (!title || Number(values.position) < 1 || Number(values.estimatedDuration) < 1) {
      setValidationError("Enter a title, a positive position, and a valid duration.");
      return;
    }

    setValidationError("");
    submitModule({
      title,
      description: values.description.trim(),
      position: Number(values.position),
      estimatedDuration: Number(values.estimatedDuration),
    });
  }

  return (
    <div className="mx-auto w-full max-w-[760px] text-[#182038]">
      <Link to={`/manage/courses/${courseId}/modules`} className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-[#4f46d9]"><Icon name="arrow" size={17} /> Back to modules</Link>
      <div className="mb-6">
        <p className="text-[10px] font-bold uppercase tracking-[1.4px] text-[#7770e6]">Course management</p>
        <h1 className="mt-1.5 font-['Poppins'] text-[27px] tracking-[-1px] text-[#202647]">Create module</h1>
        <p className="mt-1.5 text-[13px] text-[#858b9b]">A new module starts as a draft. You can edit or publish it next.</p>
      </div>
      <ModuleForm title="Module details" values={values} onChange={handleChange} onSubmit={handleSubmit} error={validationError || error?.message || ""} isSaving={isSaving} submitLabel="Create module" />
    </div>
  );
}
