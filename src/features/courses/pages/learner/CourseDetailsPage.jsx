import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import Loader from "../../../../components/Loader.jsx";
import { getCourseDetails } from "../../services/courseService.js";
import { getPublicModulesOnCourse } from "../../../modules/services/moduleServices.js";
import {
  cancelEnrollment,
  enrollInCourse,
  getMyEnrollments,
} from "../../../enrollments/services/enrollmentService.js";

export default function CourseDetailsPage() {
  const { courseId } = useParams();
  const queryClient = useQueryClient();
  const {
    data: course,
    isPending: isCoursePending,
    error: courseError,
    refetch: refetchCourse,
  } = useQuery({
    queryKey: ["courses", "public", courseId],
    queryFn: () => getCourseDetails(courseId),
    enabled: Boolean(courseId),
  });
  const {
    data: enrollment,
    isPending: isEnrollmentPending,
    error: enrollmentQueryError,
    refetch: refetchEnrollment,
  } = useQuery({
    queryKey: ["enrollments", "mine"],
    queryFn: getMyEnrollments,
    enabled: Boolean(courseId),
    select: (enrollments) => enrollments.find((item) => {
      const enrolledCourseId = item.course?._id || item.course?.id || item.course;
      return String(enrolledCourseId) === String(courseId) && item.status === "active";
    }) || null,
  });
  const {
    data: modules = [],
    isError: isModulesError,
    error: modulesError,
    refetch: refetchModules,
  } = useQuery({
    queryKey: ["modules", "public", courseId],
    queryFn: () => getPublicModulesOnCourse(courseId),
    enabled: Boolean(courseId && enrollment),
  });

  const enrollMutation = useMutation({
    mutationFn: () => enrollInCourse(courseId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["enrollments", "mine"] }),
        queryClient.invalidateQueries({ queryKey: ["modules", "public", courseId] }),
      ]);
    },
  });
  const cancelMutation = useMutation({
    mutationFn: (enrollmentId) => cancelEnrollment(enrollmentId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["enrollments", "mine"] }),
        queryClient.invalidateQueries({ queryKey: ["modules", "public", courseId] }),
      ]);
    },
  });

  const isUpdatingEnrollment = enrollMutation.isPending || cancelMutation.isPending;
  const enrollmentError = enrollMutation.error || cancelMutation.error;
  const isLoading = isCoursePending || isEnrollmentPending;
  const error = courseError || enrollmentQueryError;
  const refetchDetails = () => Promise.all([refetchCourse(), refetchEnrollment()]);

  function handleEnrollmentToggle() {
    if (enrollment) {
      cancelMutation.mutate(enrollment._id || enrollment.id);
    } else {
      enrollMutation.mutate();
    }
  }

  if (isLoading) return <div className="flex h-screen items-center justify-center"><Loader /></div>;

  return (
    <div className="text-[#182038]">
      <Link to="/courses" className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-[#4f46d9]">Back to courses</Link>
      {error || !course ? (
        <section className="rounded-xl border border-[#f1c7ce] bg-[#fff7f8] px-6 py-12 text-center" role="alert">
          <h1 className="text-lg font-semibold text-[#30364d]">Course unavailable</h1>
          <p className="mt-2 text-sm text-[#a33d50]">{error?.message || "The requested course was not found."}</p>
          {error && <button className="mt-4 rounded-[9px] bg-[#4f46d9] px-4 py-2 text-xs font-semibold text-white" type="button" onClick={refetchDetails}>Try again</button>}
        </section>
      ) : (
        <article className="overflow-hidden rounded-xl border border-[#e7e8ef] bg-white shadow-[0_8px_24px_rgba(30,34,65,0.05)]">
          <div className="h-3 bg-gradient-to-r from-[#4f46d9] to-[#8f72dd]" />
          <div className="p-6 sm:p-8">
            <p className="text-[10px] font-bold uppercase tracking-[1.4px] text-[#7770e6]">{course.category || "Course"}</p>
            <h1 className="mt-2 font-['Poppins'] text-[27px] tracking-[-1px] text-[#202647]">{course.title}</h1>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className={`text-xs font-semibold ${enrollment ? "text-[#26966f]" : "text-[#697188]"}`}>
                {enrollment ? "You are enrolled in this course." : "Enroll to access the course modules."}
              </p>
              <button
                className={`inline-flex h-10 items-center justify-center rounded-[9px] px-4 text-xs font-semibold text-white disabled:cursor-wait disabled:opacity-60 ${enrollment ? "bg-[#a33d50]" : "bg-[#4f46d9]"}`}
                type="button"
                onClick={handleEnrollmentToggle}
                disabled={isUpdatingEnrollment}
              >
                {isUpdatingEnrollment ? "Please wait…" : enrollment ? "Cancel enrollment" : "Enroll in course"}
              </button>
            </div>
            {enrollmentError && <p className="mt-3 text-sm text-[#a33d50]" role="alert">{enrollmentError.message || "Unable to update your enrollment."}</p>}
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#697188]">
              <span className="rounded-full bg-[#f1f0ff] px-3 py-1 capitalize">{course.level || "Level not specified"}</span>
              <span className="rounded-full bg-[#f1f0ff] px-3 py-1">{course.estimatedDuration != null ? `${course.estimatedDuration} minutes` : "Duration not specified"}</span>
              {course.status && <span className="rounded-full bg-[#f1f0ff] px-3 py-1 capitalize">{course.status}</span>}
            </div>
            {course._id && <p className="mt-3 text-[10px] text-[#969baa]">Course ID: {course._id}</p>}
            <section className="mt-7">
              <h2 className="text-sm font-semibold text-[#30364d]">Description</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-[1.8] text-[#6f7589]">{course.description || "No description provided."}</p>
            </section>
            <section className="mt-7 border-t border-[#eeeef3] pt-6">
              <h2 className="text-sm font-semibold text-[#30364d]">Learning objectives</h2>
              {Array.isArray(course.objectives) && course.objectives.length > 0 ? (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-[1.7] text-[#6f7589]">
                  {course.objectives.map((objective, index) => <li key={`${objective}-${index}`}>{objective}</li>)}
                </ul>
              ) : <p className="mt-2 text-sm text-[#6f7589]">No objectives provided.</p>}
            </section>
            {enrollment && isModulesError && <div className="mt-5 rounded-xl border border-[#f1c7ce] bg-[#fff7f8] p-4 text-sm text-[#a33d50]" role="alert"><p>{modulesError.message || "Unable to load course modules."}</p><button type="button" className="mt-2 text-xs font-semibold text-[#4f46d9]" onClick={() => refetchModules()}>Try again</button></div>}
            {enrollment && modules.length > 0 && (
              <section className="mt-7 border-t border-[#eeeef3] pt-6" aria-labelledby="course-modules-title">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[1.2px] text-[#7770e6]">Course content</p>
                    <h2 id="course-modules-title" className="mt-1 text-lg font-semibold text-[#30364d]">Modules</h2>
                  </div>
                  <span className="rounded-full bg-[#f1f0ff] px-3 py-1 text-[10px] font-semibold text-[#5b53c8]">
                    {modules.length} {modules.length === 1 ? "module" : "modules"}
                  </span>
                </div>
                <ol className="space-y-3">
                  {modules.map((module, index) => (
                    <li
                      key={module._id || module.id || index}
                      className="flex gap-4 rounded-xl border border-[#e7e8ef] bg-[#fcfcfe] p-4 sm:p-5"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#eeedff] text-xs font-bold text-[#4f46d9]">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-[#30364d]">
                          {module.title || `Module ${index + 1}`}
                        </h3>
                        {module.description && (
                          <p className="mt-1.5 whitespace-pre-line text-xs leading-[1.7] text-[#6f7589]">
                            {module.description}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
        </article>
      )}
    </div>
  );
}
