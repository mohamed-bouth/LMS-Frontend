import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import Icon from "../../../../components/Icon.jsx";
import Loader from "../../../../components/Loader.jsx";
import {
  deleteCourse,
  findCourseForManage,
} from "../../services/courseService.js";

export default function CourseDetailsPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setDeleting] = useState(false);

  async function handleDeleteCourse() {
    const confirmed = window.confirm(
      "Permanently delete this course and all its modules, resources, quizzes, attempts, enrollments, progress, and feedback? This cannot be undone.",
    );
    if (!confirmed) return;

    setDeleting(true);
    setDeleteError("");
    try {
      await deleteCourse(courseIdLabel);
      navigate("/manage/courses", { replace: true });
    } catch (deleteFailure) {
      setDeleteError(deleteFailure.message || "Unable to delete this course.");
      setDeleting(false);
    }
  }

  useEffect(() => {
    let isCurrent = true;

    async function fetchCourse() {
      setLoading(true);
      setError("");
      setCourse(null);

      try {
        const fetchedCourse = await findCourseForManage(courseId);
        if (!isCurrent) return;
        if (!fetchedCourse) {
          setError("The requested course was not found.");
          return;
        }
        setCourse(fetchedCourse);

      } catch (fetchError) {
        if (isCurrent) {
          setError(fetchError.message || "Unable to load course details.");
        }
      } finally {
        if (isCurrent) setLoading(false);
      }
    }

    fetchCourse();
    return () => {
      isCurrent = false;
    };
  }, [courseId]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="text-[#182038]">
        <Link
          to="/manage/courses"
          className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-[#4f46d9]"
        >
          <Icon name="arrow" size={17} /> Back to courses
        </Link>
        <section
          className="rounded-xl border border-[#f1c7ce] bg-[#fff7f8] px-6 py-12 text-center"
          role="alert"
        >
          <h1 className="text-lg font-semibold text-[#30364d]">
            Course unavailable
          </h1>
          <p className="mt-2 text-sm text-[#a33d50]">
            {error || "The requested course was not found."}
          </p>
        </section>
      </div>
    );
  }

  const courseIdLabel = course._id || course.id || courseId;
  const status = course.status || "draft";
  const isPublished = status === "published";

  return (
    <div className="text-[#182038]">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/manage/courses"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#4f46d9]"
        >
          <Icon name="arrow" size={17} /> Back to courses
        </Link>
        <div className="flex gap-2">
          <Link
            to={`/manage/courses/${courseIdLabel}/edit`}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-[9px] bg-[#4f46d9] px-4 text-xs font-semibold text-white transition hover:bg-[#4139c3]"
          >
            Edit course
          </Link>
          <button
            type="button"
            onClick={handleDeleteCourse}
            disabled={isDeleting}
            className="inline-flex h-10 items-center justify-center rounded-[9px] border border-[#f1c7ce] px-4 text-xs font-semibold text-[#a33d50] disabled:opacity-50"
          >
            {isDeleting ? "Deleting…" : "Delete course"}
          </button>
        </div>
      </div>

      {deleteError && <p className="mb-4 rounded-lg border border-[#f1c7ce] bg-[#fff7f8] p-3 text-sm text-[#a33d50]" role="alert">{deleteError}</p>}
      <article className="overflow-hidden rounded-xl border border-[#e7e8ef] bg-white shadow-[0_8px_24px_rgba(30,34,65,0.05)]">
        <div className="h-2 bg-gradient-to-r from-[#4f46d9] to-[#8f72dd]" />
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[1.4px] text-[#7770e6]">
                Course management
              </p>
              <h1 className="mt-2 font-['Poppins'] text-[27px] tracking-[-1px] text-[#202647]">
                {course.title || "Untitled course"}
              </h1>
              <p className="mt-1 text-xs text-[#858b9b]">
                Course ID: {courseIdLabel}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold capitalize ${
                isPublished
                  ? "bg-[#e3f7f0] text-[#26966f]"
                  : "bg-[#fff0d8] text-[#9a671e]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isPublished ? "bg-[#26966f]" : "bg-[#d49a38]"
                }`}
              />
              {status}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-2 text-xs text-[#697188]">
            <span className="rounded-full bg-[#f1f0ff] px-3 py-1 capitalize">
              {course.category || "Category not specified"}
            </span>
            <span className="rounded-full bg-[#f1f0ff] px-3 py-1 capitalize">
              {course.level || "Level not specified"}
            </span>
            <span className="rounded-full bg-[#f1f0ff] px-3 py-1">
              {course.estimatedDuration != null
                ? `${course.estimatedDuration} minutes`
                : "Duration not specified"}
            </span>
          </div>

          <section className="mt-7">
            <h2 className="text-sm font-semibold text-[#30364d]">
              Description
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-[1.8] text-[#6f7589]">
              {course.description || "No description provided."}
            </p>
          </section>

          <section className="mt-7 border-t border-[#eeeef3] pt-6">
            <h2 className="text-sm font-semibold text-[#30364d]">
              Learning objectives
            </h2>
            {Array.isArray(course.objectives) && course.objectives.length > 0 ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-[1.7] text-[#6f7589]">
                {course.objectives.map((objective, index) => (
                  <li key={`${objective}-${index}`}>{objective}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-[#6f7589]">
                No objectives provided.
              </p>
            )}
          </section>

          <section className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#eeeef3] pt-6">
            <div>
              <h2 className="text-lg font-semibold text-[#30364d]">Course modules</h2>
              <p className="mt-1 text-xs text-[#6f7589]">Manage module content, order, and publishing.</p>
            </div>
            <Link to={`/manage/courses/${courseIdLabel}/modules`} className="inline-flex h-10 items-center rounded-[9px] border border-[#dfe2ea] px-4 text-xs font-semibold text-[#4f46d9]">
              Manage modules
            </Link>
          </section>
        </div>
      </article>
    </div>
  );
}