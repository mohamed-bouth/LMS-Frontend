import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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

function EditModuleForm({ courseId, moduleId, module }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [values, setValues] = useState({
    title: module.title || "",
    description: module.description || "",
    position: String(module.position || 1),
    estimatedDuration: String(module.estimatedDuration || 30),
  });
  const [validationError, setValidationError] = useState("");
  const invalidateModuleLists = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ["modules", "course", courseId] }),
    queryClient.invalidateQueries({ queryKey: ["modules", "public", courseId] }),
  ]);

  const updateMutation = useMutation({
    mutationFn: (changes) => updateModule(moduleId, changes),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["modules", "detail", moduleId] }),
        invalidateModuleLists(),
      ]);
    },
  });
  const visibilityMutation = useMutation({
    mutationFn: (isPublished) => isPublished ? unpublishModule(moduleId) : publishModule(moduleId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["modules", "detail", moduleId] }),
        invalidateModuleLists(),
      ]);
    },
  });
  const deleteMutation = useMutation({
    mutationFn: () => deleteModule(moduleId),
    onSuccess: async () => {
      await invalidateModuleLists();
      navigate(`/manage/courses/${courseId}/modules`, { replace: true });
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
    updateMutation.mutate({
      title,
      description: values.description.trim(),
      position: Number(values.position),
      estimatedDuration: Number(values.estimatedDuration),
    });
  }

  function toggleVisibility() {
    visibilityMutation.mutate(module.status === "published");
  }

  function handleDelete() {
    const confirmed = window.confirm(
      "Permanently delete this module, its resources and uploaded files, quiz, and quiz attempts? Course progress references to it will also be removed.",
    );
    if (confirmed) deleteMutation.mutate();
  }

  const error = validationError || updateMutation.error?.message || visibilityMutation.error?.message || deleteMutation.error?.message || "";
  const isWorking = visibilityMutation.isPending || deleteMutation.isPending;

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
        isSaving={updateMutation.isPending}
        submitLabel="Save changes"
        secondaryActions={(
          <>
            <button type="button" disabled={isWorking} onClick={toggleVisibility} className="rounded-lg border border-[#dfe2ea] px-4 py-2.5 text-xs font-semibold text-[#4f46d9] disabled:opacity-50">{visibilityMutation.isPending ? "Working…" : module.status === "published" ? "Unpublish" : "Publish"}</button>
            <button type="button" disabled={isWorking} onClick={handleDelete} className="rounded-lg border border-[#f1c7ce] px-4 py-2.5 text-xs font-semibold text-[#a33d50] disabled:opacity-50">{deleteMutation.isPending ? "Deleting…" : "Delete permanently"}</button>
          </>
        )}
      />
    </div>
  );
}

export default function EditModulePage() {
  const { courseId, moduleId } = useParams();
  const {
    data: module,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["modules", "detail", moduleId],
    queryFn: () => getModuleDetails(moduleId),
    enabled: Boolean(moduleId),
  });

  if (isPending) return <div className="flex h-screen items-center justify-center"><Loader /></div>;

  if (isError || !module) {
    return (
      <div className="text-[#182038]">
        <Link to={`/manage/courses/${courseId}/modules`} className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-[#4f46d9]"><Icon name="arrow" size={17} /> Back to modules</Link>
        <p role="alert" className="rounded-xl border border-[#f1c7ce] bg-[#fff7f8] p-4 text-sm text-[#a33d50]">{error?.message || "Module unavailable."}</p>
        {isError && <button type="button" onClick={() => refetch()} className="mt-3 text-xs font-semibold text-[#4f46d9]">Try again</button>}
      </div>
    );
  }

  return <EditModuleForm courseId={courseId} moduleId={moduleId} module={module} />;
}
