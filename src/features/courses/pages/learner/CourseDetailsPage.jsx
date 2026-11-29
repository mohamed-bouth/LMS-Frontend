import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import Loader from "../../../../components/Loader.jsx";
import { getCourseDetails, getPublicModulesOnCourse } from "../../services/courseService.js";
import {
  cancelEnrollment,
  enrollInCourse,
  getMyEnrollments,
} from "../../../enrollments/services/enrollmentService.js";

export default function CourseDetailsPage() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([])
  const [enrollment, setEnrollment] = useState(null);
  const [isLoading, setLoading] = useState(true);
  const [isUpdatingEnrollment, setUpdatingEnrollment] = useState(false);
  const [error, setError] = useState("");
  const [enrollmentError, setEnrollmentError] = useState("");

  useEffect(() => {
    async function fetchCourseAndEnrollment() {
      setLoading(true);
      setError("");
      setCourse(null);
      setEnrollment(null);
      setModules([]);
      try {
        const [fetchedCourse, enrollments] = await Promise.all([
          getCourseDetails(courseId),
          getMyEnrollments(),
        ]);
        const currentEnrollment = enrollments.find((item) => {
          const enrolledCourseId = item.course?._id || item.course?.id || item.course;
          return String(enrolledCourseId) === String(courseId) && item.status === "active";
        }) || null;
        setCourse(fetchedCourse);
        setEnrollment(currentEnrollment);
        if (currentEnrollment) {
          const fetchedModules = await getPublicModulesOnCourse(courseId);
          setModules(fetchedModules);
        }
      } catch (fetchError) {
        setError(fetchError.message || "Unable to load course details.");
      } finally {
        setLoading(false);
      }
    }
    fetchCourseAndEnrollment();
  }, [courseId]);

  async function handleEnrollmentToggle() {
    setUpdatingEnrollment(true);
    setEnrollmentError("");
    try {
      if (enrollment) {
        await cancelEnrollment(enrollment._id || enrollment.id);
        setEnrollment(null);
        setModules([]);
      } else {
        const createdEnrollment = await enrollInCourse(courseId);
        setEnrollment(createdEnrollment);
        const fetchedModules = await getPublicModulesOnCourse(courseId);
        setModules(fetchedModules);
      }
    } catch (actionError) {
      setEnrollmentError(actionError.message || "Unable to update your enrollment.");
    } finally {
      setUpdatingEnrollment(false);
    }
  }

  if (isLoading) return <div className="flex h-screen items-center justify-center"><Loader /></div>;

  return (
    <main className="mx-auto w-full max-w-[900px] px-5 py-7 text-[#182038] sm:px-8 lg:px-10 lg:py-9">
      <Link to="/courses" className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-[#4f46d9]">Back to courses</Link>
      {error || !course ? (
        <section className="rounded-xl border border-[#f1c7ce] bg-[#fff7f8] px-6 py-12 text-center" role="alert">
          <h1 className="text-lg font-semibold text-[#30364d]">Course unavailable</h1>
          <p className="mt-2 text-sm text-[#a33d50]">{error || "The requested course was not found."}</p>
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
            {enrollmentError && <p className="mt-3 text-sm text-[#a33d50]" role="alert">{enrollmentError}</p>}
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
            {modules.length > 0 && (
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
    </main>
  );
}
