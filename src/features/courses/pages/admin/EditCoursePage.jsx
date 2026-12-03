import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import Icon from "../../../../components/Icon.jsx";
import Loader from "../../../../components/Loader.jsx";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { findCourseForManage, updateCourse } from "../../services/courseService.js";

function EditCourseForm({ course }) {
  const [values, setValues] = useState({
    title: course.title || "",
    description: course.description || "",
    objectives: Array.isArray(course.objectives)
      ? course.objectives.join("\n")
      : course.objectives || "",
    level: course.level || "beginner",
    category: course.category || "",
    estimatedDuration: course.estimatedDuration || "",
  });
  const [validationError, setValidationError] = useState("");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const courseId = course._id || course.id;

  const {
    mutate: saveCourse,
    error,
    isPending: isSaving,
  } = useMutation({
    mutationFn: ({ courseId, changes }) => updateCourse(courseId, changes),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["courses"] });
      navigate("/manage/courses");
    },
  });

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setValidationError("");
  }

  function submit(event) {
    event.preventDefault();
    const title = values.title.trim();
    const description = values.description.trim();
    const category = values.category.trim();
    const estimatedDuration = Number(values.estimatedDuration);

    if (!title || !description || !category || !values.estimatedDuration || estimatedDuration < 1) {
      setValidationError("Complete all required fields with a valid duration.");
      return;
    }

    setValidationError("");
    saveCourse({
      courseId,
      changes: {
        title,
        description,
        objectives: values.objectives
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
        level: values.level,
        category,
        estimatedDuration,
      },
    });
  }

  return (
    <div className="mx-auto w-full max-w-[760px] text-[#182038]">
      <Link
        to="/manage/courses"
        className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-[#4f46d9]"
      >
        <Icon name="arrow" size={17} /> Back to courses
      </Link>
      <div className="mb-6">
        <p className="text-[10px] font-bold uppercase tracking-[1.4px] text-[#7770e6]">
          Courses management
        </p>
        <h1 className="mt-1.5 font-['Poppins'] text-[27px] tracking-[-1px] text-[#202647]">
          Edit course
        </h1>
        <p className="mt-1.5 text-[13px] text-[#858b9b]">
          Update the details learners see for this course.
        </p>
      </div>
      <form
        className="rounded-xl border border-[#e7e8ef] bg-white p-5 shadow-[0_8px_24px_rgba(30,34,65,0.05)] sm:p-7"
        onSubmit={submit}
        noValidate
      >
        <label className="mb-4 block text-xs font-semibold text-[#343a51]">
          Course title *
          <input
            className="mt-1.5 h-11 w-full rounded-lg border border-[#dfe2ea] px-3 text-sm font-normal outline-none focus:border-[#7770e6]"
            name="title"
            value={values.title}
            onChange={updateField}
          />
        </label>
        <label className="mb-4 block text-xs font-semibold text-[#343a51]">
          Description *
          <textarea
            className="mt-1.5 min-h-28 w-full rounded-lg border border-[#dfe2ea] px-3 py-2 text-sm font-normal outline-none focus:border-[#7770e6]"
            name="description"
            value={values.description}
            onChange={updateField}
          />
        </label>
        <label className="mb-4 block text-xs font-semibold text-[#343a51]">
          Objectives
          <textarea
            className="mt-1.5 min-h-24 w-full rounded-lg border border-[#dfe2ea] px-3 py-2 text-sm font-normal outline-none focus:border-[#7770e6]"
            name="objectives"
            value={values.objectives}
            onChange={updateField}
            placeholder="One objective per line"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-xs font-semibold text-[#343a51]">
            Category *
            <input
              className="mt-1.5 h-11 w-full rounded-lg border border-[#dfe2ea] px-3 text-sm font-normal outline-none focus:border-[#7770e6]"
              name="category"
              value={values.category}
              onChange={updateField}
              placeholder="Programming"
            />
          </label>
          <label className="block text-xs font-semibold text-[#343a51]">
            Level
            <select
              className="mt-1.5 h-11 w-full rounded-lg border border-[#dfe2ea] bg-white px-3 text-sm font-normal outline-none focus:border-[#7770e6]"
              name="level"
              value={values.level}
              onChange={updateField}
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </label>
          <label className="block text-xs font-semibold text-[#343a51]">
            Duration (minutes) *
            <input
              className="mt-1.5 h-11 w-full rounded-lg border border-[#dfe2ea] px-3 text-sm font-normal outline-none focus:border-[#7770e6]"
              name="estimatedDuration"
              type="number"
              min="1"
              value={values.estimatedDuration}
              onChange={updateField}
            />
          </label>
        </div>
        {validationError && (
          <p className="mb-4 mt-5 text-sm text-[#a33d50]" role="alert">
            {validationError}
          </p>
        )}
        {error && (
          <p className="mb-4 mt-2 text-sm text-[#a33d50]" role="alert">
            {error.message || "Unable to update the course."}
          </p>
        )}
        <div className="flex justify-end gap-3 border-t border-[#eeeef3] pt-5">
          <Link
            to="/manage/courses"
            className="rounded-[9px] border border-[#dfe2ea] px-4 py-2.5 text-xs font-semibold text-[#596077]"
          >
            Cancel
          </Link>
          <button
            className="h-10 w-30 rounded-[9px] bg-[#4f46d9] px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
            type="submit"
            disabled={isSaving}
          >
            {isSaving ? (
              <div className="flex items-center justify-center">
                <Loader size={5} />
              </div>
            ) : (
              "Save changes"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function EditCoursePage() {
  const { courseId } = useParams();
  const {
    data: course,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["courses", "admin", courseId],
    queryFn: () => findCourseForManage(courseId),
    enabled: Boolean(courseId),
  });

  if (isPending) {
    return (
      <div className="grid min-h-[calc(100vh-76px)] place-items-center">
        <Loader darkMode />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-[#f1c7ce] bg-[#fff7f8] p-6 text-center" role="alert">
        <p className="text-sm text-[#a33d50]">
          {error.message || "Unable to load this course."}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-lg border border-[#e1e2ec] px-4 py-2 text-xs font-semibold text-[#4f46d9]"
        >
          Try again
        </button>
        <Link to="/manage/courses" className="ml-4 text-xs font-semibold text-[#4f46d9]">
          Back to courses
        </Link>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="p-8 text-center text-sm text-[#697188]">
        Course not found. <Link to="/manage/courses" className="text-[#4f46d9]">Back to courses</Link>
      </div>
    );
  }

  return <EditCourseForm course={course} />;
}
