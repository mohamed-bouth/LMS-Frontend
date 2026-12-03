import { useState } from "react";
import { Link, useNavigate } from "react-router";
import Icon from "../../../../components/Icon.jsx";
import Loader from "../../../../components/Loader.jsx";
import {
  archiveCourse,
  getManagedCourses,
  updateCourseStatus,
} from "../../services/courseService.js";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export default function AdminCoursesPage() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const queryClient = useQueryClient()

  const {
    data: courses = [],
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({ queryKey: ["courses", "admin"], queryFn: getManagedCourses });

  const filteredCourses = courses.filter((course) =>
    `${course.title || ""} ${course.description || ""} ${course.category || ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const {mutate: updateCourseStatusMutation, isPending: isUpdating} = useMutation({
    mutationFn: ({ courseId, action }) => updateCourseStatus(courseId, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
  });

  const {mutate: archiveCourseMutation, isPending: isArchiving} = useMutation({
    mutationFn: archiveCourse,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"]})
    }
  })

  async function handleChangeStatus(course) {
    const courseId = course._id || course.id;
    const action = course.status === "published" ? "unpublish" : "publish";
    updateCourseStatusMutation({courseId, action});
  }

  async function handleArchiveCourse(courseId) {
    archiveCourseMutation(courseId)
  }

  if (isError) {
    return (
      <div
        className="rounded-xl border border-[#f1c7ce] bg-[#fff7f8] p-6 text-center"
        role="alert"
      >
        <p className="text-sm text-[#a33d50]">
          {error.message || "Unable to load courses."}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-lg border border-[#e1e2ec] px-4 py-2 text-xs font-semibold text-[#4f46d9]"
        >
          Try again
        </button>
      </div>
    );
  }

  if (isPending || isUpdating || isArchiving) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader />
      </div>
    );
  }

  return (
    <div className="text-[#182038]">
      <div className="mb-6">
        <p className="text-[10px] font-bold uppercase tracking-[1.4px] text-[#7770e6]">
          Administration
        </p>
        <h1 className="mt-1.5 font-['Poppins'] text-[27px] tracking-[-1px] text-[#202647]">
          Courses Management
        </h1>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <p className="mt-1.5 text-[13px] text-[#858b9b]">
            Review courses and manage their publication status.
          </p>
          <Link
            to="new"
            className="inline-flex items-center justify-center gap-2 rounded-[9px] bg-[#4f46d9] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#4139c3]"
          >
            <Icon name="plus" size={17} /> Create course
          </Link>
        </div>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex h-11 max-w-[380px] flex-1 items-center gap-2 rounded-[10px] border border-[#dfe2ea] bg-white px-3.5 text-[#9298a9]">
          <Icon name="search" size={17} />
          <input
            className="min-w-0 flex-1 border-0 bg-transparent text-sm outline-none"
            type="search"
            placeholder="Search courses..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <span className="text-[11px] text-[#8c92a3]">
          <strong className="text-[#4f566b]">{filteredCourses.length}</strong>{" "}
          {filteredCourses.length === 1 ? "course" : "courses"}
        </span>
      </div>

      {error ? (
        <div
          className="rounded-xl border border-[#f1c7ce] bg-[#fff7f8] px-6 py-12 text-center"
          role="alert"
        >
          <p className="text-sm font-semibold text-[#a33d50]">{error}</p>
          <button
            className="mt-4 rounded-[9px] bg-[#4f46d9] px-4 py-2 text-xs font-semibold text-white"
            type="button"
            onClick={() => refetch()}
          >
            Try again
          </button>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="rounded-xl border border-[#e7e8ef] bg-white px-6 py-16 text-center">
          <h2 className="text-base font-semibold text-[#30364d]">
            No courses found
          </h2>
          <p className="mt-2 text-sm text-[#697188]">
            {search
              ? "There are no courses matching your search."
              : "Create a course to get started."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#e7e8ef] bg-white shadow-[0_8px_24px_rgba(30,34,65,0.05)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] border-collapse text-left">
              <thead className="bg-[#f8f8fc]">
                <tr className="border-b border-[#e7e8ef] text-[10px] font-bold uppercase tracking-[1px] text-[#858b9b]">
                  <th className="px-5 py-4">Course</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Level</th>
                  <th className="px-5 py-4">Duration</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eeeef3]">
                {filteredCourses.map((course) => {
                  const courseId = course._id || course.id;
                  const isPublished = course.status === "published";
                  return (
                    <tr
                      className="transition-colors hover:bg-[#fbfbfe]"
                      key={courseId}
                    >
                      <td className="max-w-[360px] px-5 py-4">
                        <p className="truncate text-sm font-semibold text-[#30364d]">
                          {course.title || "Untitled course"}
                        </p>
                        <p className="mt-1 line-clamp-1 text-[11px] text-[#858b9b]">
                          {course.description || "No description provided."}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#596077]">
                        {course.category || "Uncategorized"}
                      </td>
                      <td className="px-5 py-4 text-xs capitalize text-[#596077]">
                        {course.level || "—"}
                      </td>
                      <td className="px-5 py-4 text-xs text-[#596077]">
                        {course.estimatedDuration != null
                          ? `${course.estimatedDuration} min`
                          : "—"}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${isPublished ? "bg-[#e3f7f0] text-[#26966f]" : "bg-[#fff0d8] text-[#9a671e]"}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${isPublished ? "bg-[#26966f]" : "bg-[#d49a38]"}`}
                          />
                          {course.status || "draft"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            className="rounded-lg border border-[#e1e2ec] px-3 py-2 text-[10px] font-semibold text-[#4f46d9] transition hover:border-[#c9c6f5] hover:bg-[#f5f4ff]"
                            type="button"
                            onClick={() => navigate(courseId)}
                          >
                            View
                          </button>
                          <button
                            className="rounded-lg border border-[#e1e2ec] px-3 py-2 text-[10px] font-semibold text-[#4f46d9] transition hover:border-[#c9c6f5] hover:bg-[#f5f4ff]"
                            type="button"
                            onClick={() => navigate(`${courseId}/edit`)}
                          >
                            Edit
                          </button>
                          <button
                            className="rounded-lg border border-[#e1e2ec] px-3 py-2 text-[10px] font-semibold text-[#4f46d9] transition hover:border-[#c9c6f5] hover:bg-[#f5f4ff] disabled:opacity-50"
                            type="button"
                            onClick={() => handleChangeStatus(course)}
                          >
                            {
                              isPublished
                                ? "Unpublish"
                                : "Publish"}
                          </button>
                          <button
                            className="rounded-lg border border-[#f0d6db] px-3 py-2 text-[10px] font-semibold text-[#a33d50] transition hover:bg-[#fff4f6] disabled:opacity-50"
                            type="button"
                            onClick={() => handleArchiveCourse(courseId)}
                          >
                            Archive
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-[#eeeef3] bg-[#fcfcfe] px-5 py-3 text-[10px] text-[#9298a9]">
            <span>
              Showing {filteredCourses.length}{" "}
              {filteredCourses.length === 1 ? "course" : "courses"}
            </span>
            <span>Scroll horizontally to see all columns</span>
          </div>
        </div>
      )}
    </div>
  );
}
