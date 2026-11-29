import { useEffect, useState } from "react";
import { Link } from "react-router";
import Icon from "../../../components/Icon.jsx";
import Loader from "../../../components/Loader.jsx";
import { useAuth } from "../../auth/contexts/AuthContext.jsx";
import { getDashboardStatistics } from "../services/dashboardService.js";

function formatLabel(value = "") {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/^\w/, (letter) => letter.toUpperCase());
}

function getIconName(label = "") {
  const name = label.toLowerCase();
  if (name.includes("user") || name.includes("learner")) return "users";
  if (name.includes("course")) return "courses";
  if (name.includes("progress") || name.includes("complete")) return "check";
  if (name.includes("feedback") || name.includes("rating")) return "shield";
  if (name.includes("enroll")) return "book";
  return "courses";
}

function isProgressMetric(label = "") {
  return /progress|rate|percentage/i.test(label);
}

function displayValue(value, label = "") {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") {
    const formatted = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(value);
    return isProgressMetric(label) ? `${formatted}%` : formatted;
  }
  if (typeof value === "object") {
    return value.title || value.name || value.label || value._id || JSON.stringify(value);
  }
  return String(value);
}

function MetricCard({ label, value, index = 0 }) {
  const progress = typeof value === "number" && isProgressMetric(label);
  const progressWidth = progress ? Math.min(100, Math.max(0, value)) : 0;

  return (
    <article className="group relative min-h-[152px] overflow-hidden rounded-2xl border border-[#e8e9f1] bg-gradient-to-br from-white via-white to-[#faf9ff] p-5 shadow-[0_8px_25px_rgba(30,34,65,0.045)] transition duration-200 hover:-translate-y-1 hover:border-[#d7d4fa] hover:shadow-[0_15px_30px_rgba(54,50,123,0.1)]" style={{ transitionDelay: `${Math.min(index, 8) * 20}ms` }}>
      <div className="pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-[#7770e6]/[0.07] blur-sm transition duration-300 group-hover:scale-125 group-hover:bg-[#7770e6]/[0.12]" />
      <div className="relative flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#eeedff] text-[#5650c9] transition group-hover:rotate-3 group-hover:scale-105"><Icon name={getIconName(label)} size={19} /></span>
        <span className="text-[10px] font-bold uppercase tracking-[.35px] text-[#7c8294]">{formatLabel(label)}</span>
      </div>
      <p className="relative mt-[18px] font-['Poppins'] text-[clamp(25px,3vw,32px)] font-semibold leading-none tracking-[-1px] text-[#272c4b]">{displayValue(value, label)}</p>
      <div className="mt-[19px] h-1 overflow-hidden rounded-full bg-[#efeff6]">
        {progress ? (
          <span className="block h-full rounded-full bg-gradient-to-r from-[#5a55cf] to-[#9d93ed] transition-[width] duration-700" style={{ width: `${progressWidth}%` }} />
        ) : (
          <span className="block h-full w-[31%] animate-pulse rounded-full bg-gradient-to-r from-[#7069de] to-[#b1acf5]" />
        )}
      </div>
    </article>
  );
}

function StatisticsSection({ title, value }) {
  if (Array.isArray(value)) {
    if (value.length === 0) {
      return <section className="mt-6 rounded-2xl border border-[#e8e9f1] bg-white p-5 shadow-[0_8px_25px_rgba(30,34,65,0.045)]"><h3 className="text-sm font-bold text-[#30364d]">{title}</h3><p className="mt-3 text-xs text-[#858b9b]">No {title.toLowerCase()} to show yet.</p></section>;
    }

    if (!value.some((item) => item && typeof item === "object" && !Array.isArray(item))) {
      return (
        <section className="mt-6 rounded-2xl border border-[#e8e9f1] bg-white p-5 shadow-[0_8px_25px_rgba(30,34,65,0.045)]">
          <h3 className="text-sm font-bold text-[#30364d]">{title}</h3>
          <ol className="mt-3">{value.map((item, index) => <li className="flex items-center gap-3 border-t border-[#f0f0f5] py-3 text-xs text-[#596077]" key={index}><span className="text-[10px] font-extrabold text-[#7770e6]">{String(index + 1).padStart(2, "0")}</span><span>{displayValue(item)}</span></li>)}</ol>
        </section>
      );
    }

    return (
      <section className="mt-6 rounded-2xl border border-[#e8e9f1] bg-white p-5 shadow-[0_8px_25px_rgba(30,34,65,0.045)] sm:p-6">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div><span className="text-[9px] font-extrabold uppercase tracking-[1.3px] text-[#7770e6]">By course</span><h3 className="mt-1 text-base font-bold text-[#30364d]">{formatLabel(title)}</h3></div>
          <span className="rounded-full bg-[#f1f0ff] px-3 py-1.5 text-[9px] font-extrabold text-[#5b53c8]">{value.length} {value.length === 1 ? "item" : "items"}</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {value.map((item, index) => {
            const fields = Object.entries(item || {}).filter(([, fieldValue]) => fieldValue !== undefined && fieldValue !== null);
            const titleField = fields.find(([key]) => /title|name/i.test(key));
            const statusField = fields.find(([key]) => /status/i.test(key));
            const progressField = fields.find(([key, fieldValue]) => isProgressMetric(key) && typeof fieldValue === "number");
            return (
              <article className="rounded-xl border border-[#ececf3] bg-gradient-to-br from-white to-[#fcfcff] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#d7d4fa] hover:shadow-[0_12px_25px_rgba(54,50,123,0.08)]" key={item?._id || item?.id || index}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-[#9b9eaf]">{String(index + 1).padStart(2, "0")}</span>
                  {statusField && <span className="rounded-full bg-[#e8f7f1] px-2.5 py-1 text-[9px] font-extrabold capitalize text-[#238766]">{displayValue(statusField[1])}</span>}
                </div>
                <h4 className="mt-3 text-sm font-bold text-[#30364d]">{titleField ? displayValue(titleField[1]) : `${formatLabel(title)} ${index + 1}`}</h4>
                {progressField && <div className="mt-4"><div className="mb-2 flex justify-between gap-2 text-[9px] text-[#858b9b]"><span>{formatLabel(progressField[0])}</span><strong className="text-[#5550bd]">{displayValue(progressField[1], progressField[0])}</strong></div><div className="h-1 overflow-hidden rounded-full bg-[#efeff6]"><span className="block h-full rounded-full bg-gradient-to-r from-[#5a55cf] to-[#9d93ed]" style={{ width: `${Math.min(100, Math.max(0, progressField[1]))}%` }} /></div></div>}
                <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-[#eeeef3] pt-3">
                  {fields.filter(([key]) => key !== titleField?.[0] && key !== statusField?.[0] && key !== progressField?.[0]).map(([key, fieldValue]) => <div className="min-w-0" key={key}><dt className="text-[9px] text-[#969baa]">{formatLabel(key)}</dt><dd className="mt-1 break-words text-[11px] font-bold text-[#4d5368]">{displayValue(fieldValue, key)}</dd></div>)}
                </dl>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  if (!value || typeof value !== "object") return <MetricCard label={title} value={value} />;

  const entries = Object.entries(value).filter(([, item]) => item !== undefined);
  const metrics = entries.filter(([, item]) => item === null || typeof item !== "object");
  const nested = entries.filter(([, item]) => item && typeof item === "object");

  return (
    <section className="mt-7">
      {title && <div className="mb-4 flex items-center gap-4"><div><span className="text-[9px] font-extrabold uppercase tracking-[1.3px] text-[#7770e6]">Statistics</span><h3 className="mt-1 font-['Poppins'] text-lg font-semibold text-[#30364d]">{formatLabel(title)}</h3></div><span className="h-px flex-1 bg-gradient-to-r from-[#e6e5f3] to-transparent" /></div>}
      {metrics.length > 0 && <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-3.5">{metrics.map(([key, item], index) => <MetricCard label={key} value={item} index={index} key={key} />)}</div>}
      {nested.map(([key, item]) => <StatisticsSection key={key} title={key} value={item} />)}
    </section>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase();
  const isAdmin = role === "admin";
  const [statistics, setStatistics] = useState(null);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(false);

  useEffect(() => {
    async function fetchStatistics() {
      setLoading(true);
      setError("");
      try {
        setStatistics(await getDashboardStatistics(role));
      } catch (fetchError) {
        setError(fetchError.message || "Unable to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    }
    fetchStatistics();
  }, [role, refresh]);

  return (
    <div className="py-1 text-[#182038]">
      <section className={`relative isolate mb-7 min-h-[240px] overflow-hidden rounded-[22px] bg-[linear-gradient(118deg,#28265e_0%,#4842aa_56%,#756cdb_100%)] p-6 text-white shadow-[0_22px_48px_rgba(54,50,123,0.18)] sm:p-9 lg:p-12 ${!isAdmin ? "bg-[linear-gradient(118deg,#263b66_0%,#3b69a1_56%,#64a7b5_100%)]" : ""}`}>
        <div className="pointer-events-none absolute -right-20 -top-40 -z-10 h-[360px] w-[360px] rounded-full border border-white/15 shadow-[0_0_0_34px_rgba(255,255,255,0.035),0_0_0_70px_rgba(255,255,255,0.025)]" />
        <div className="pointer-events-none absolute -bottom-48 right-[32%] -z-10 h-[280px] w-[280px] rounded-full border border-white/15" />
        <div className="flex min-h-[150px] flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[1px] text-white/90 backdrop-blur"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#82e0b5] shadow-[0_0_12px_rgba(130,224,181,0.8)]" />{isAdmin ? "Platform overview" : "Your teaching overview"}</span>
            <h1 className="mt-4 font-['Poppins'] text-[clamp(27px,4vw,38px)] font-semibold tracking-[-1.3px]">Good to see you{user?.name ? `, ${user.name.split(" ")[0]}` : ""}.</h1>
            <p className="mt-2 text-[13px] text-white/70">{isAdmin ? "Here’s what’s happening across EduLearn today." : "A live snapshot of your courses and learner progress."}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/manage/courses" className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[10px] bg-white px-4 text-[11px] font-bold text-[#403b9b] transition hover:-translate-y-0.5 hover:shadow-lg">Manage courses <Icon name="arrow" size={16} /></Link>
            <button className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[10px] border border-white/25 bg-white/10 px-4 text-[11px] font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/15 disabled:cursor-wait disabled:opacity-60" type="button" disabled={isLoading} onClick={() => setRefresh((current) => !current)}><Icon name="refresh" size={16} /> Refresh data</button>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-3.5 text-[8px] font-bold tracking-[1.6px] text-white/50"><span>EDULEARN LMS</span><span>{isAdmin ? "ADMIN WORKSPACE" : "TRAINER WORKSPACE"}</span></div>
      </section>

      {isLoading ? (
        <div className="flex min-h-[270px] flex-col items-center justify-center gap-3.5 text-xs text-[#858b9b]"><Loader /><p>Gathering your latest statistics…</p></div>
      ) : error ? (
        <section className="mt-6 flex flex-wrap items-center gap-3.5 rounded-2xl border border-[#f1c7ce] bg-[#fff8f9] p-5" role="alert"><span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-[#f9e3e7] font-extrabold text-[#a33d50]">!</span><div className="min-w-0 flex-1"><h2 className="text-[13px] font-bold text-[#823445]">Statistics couldn’t load</h2><p className="mt-1 text-[11px] text-[#9b6672]">{error}</p></div><button className="rounded-lg bg-[#4f46d9] px-3 py-2 text-[10px] font-bold text-white" type="button" onClick={() => setRefresh((current) => !current)}>Try again</button></section>
      ) : statistics && Object.keys(statistics).length > 0 ? (
        <StatisticsSection title="Overview" value={statistics} />
      ) : (
        <section className="mt-6 rounded-2xl border border-[#e8e9f1] bg-white px-5 py-11 text-center shadow-[0_8px_25px_rgba(30,34,65,0.045)]"><span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#eeedff] text-[#5650c9]"><Icon name="courses" size={24} /></span><h2 className="mt-3 text-base font-bold text-[#30364d]">No statistics available yet</h2><p className="mt-2 text-xs text-[#858b9b]">Your dashboard will fill in as courses and learners are added.</p></section>
      )}
    </div>
  );
}
