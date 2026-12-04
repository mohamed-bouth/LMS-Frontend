import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
  const queryClient = useQueryClient();
  const {
    data: modules = [],
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["modules", "course", courseId],
    queryFn: () => getPublicModulesOnCourse(courseId),
    enabled: Boolean(courseId),
  });

  const visibilityMutation = useMutation({
    mutationFn: ({ moduleId, isPublished }) =>
      isPublished ? unpublishModule(moduleId) : publishModule(moduleId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["modules", "course", courseId] }),
        queryClient.invalidateQueries({ queryKey: ["modules", "public", courseId] }),
      ]);
    },
  });
  const deleteMutation = useMutation({
    mutationFn: deleteModule,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["modules", "course", courseId] }),
        queryClient.invalidateQueries({ queryKey: ["modules", "public", courseId] }),
      ]);
    },
  });

  function changeVisibility(module) {
    visibilityMutation.mutate({
      moduleId: getModuleId(module),
      isPublished: module.status === "published",
    });
  }

  function removeModule(module) {
    const confirmed = window.confirm(
      "Permanently delete this module, its resources and uploaded files, quiz, and quiz attempts? Course progress references to it will also be removed.",
    );
    if (confirmed) deleteMutation.mutate(getModuleId(module));
  }

  const mutationError = visibilityMutation.error || deleteMutation.error;

  if (isPending) {
    return <div className="flex h-screen items-center justify-center"><Loader /></div>;
  }

  if (isError) {
    return (
      <div className="m-6 rounded-xl border border-[#f1c7ce] bg-[#fff7f8] p-6 text-center" role="alert">
        <p className="text-sm text-[#a33d50]">{error.message || "Unable to load modules."}</p>
        <button type="button" onClick={() => refetch()} className="mt-4 rounded-lg border border-[#e1e2ec] px-4 py-2 text-xs font-semibold text-[#4f46d9]">Try again</button>
      </div>
    );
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

      {mutationError && <p className="mb-4 rounded-lg border border-[#f1c7ce] bg-[#fff7f8] p-3 text-sm text-[#a33d50]" role="alert">{mutationError.message || "Unable to update the module."}</p>}
      {modules.length === 0 ? (
        <section className="rounded-xl border border-[#e7e8ef] bg-white px-6 py-16 text-center">
          <h2 className="text-base font-semibold text-[#30364d]">No published modules</h2>
          <p className="mt-2 text-sm text-[#697188]">Create a module to start building this course.</p>
        </section>
      ) : (
        <ol className="space-y-3">
          {modules.map((module, index) => {
            const moduleId = getModuleId(module);
            const isSavingVisibility = visibilityMutation.isPending && visibilityMutation.variables?.moduleId === moduleId;
            const isDeleting = deleteMutation.isPending && deleteMutation.variables === moduleId;
            const isBusy = isSavingVisibility || isDeleting;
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
                <button type="button" disabled={isBusy} onClick={() => changeVisibility(module)} className="rounded-lg border border-[#dfe2ea] px-3 py-2 text-[10px] font-semibold text-[#4f46d9] disabled:opacity-50">{isSavingVisibility ? "Saving…" : module.status === "published" ? "Unpublish" : "Publish"}</button>
                <button type="button" disabled={isBusy} onClick={() => removeModule(module)} className="rounded-lg border border-[#f1c7ce] px-3 py-2 text-[10px] font-semibold text-[#a33d50] disabled:opacity-50">{isDeleting ? "Working…" : "Delete"}</button>
              </div>
            </li>;
          })}
        </ol>
      )}
      <p className="mt-4 text-xs text-[#858b9b]">The API returns published modules in this list. Newly created drafts open directly for editing.</p>
    </div>
  );
}
