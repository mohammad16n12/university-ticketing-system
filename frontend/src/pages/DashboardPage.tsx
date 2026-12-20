import React, { useState, useMemo } from "react";
import {
  Send,
  Layers,
  CheckCircle2,
  Clock,
  Sparkles,
  LogOut,
  PlusCircle,
  Hash,
  FolderKanban,
  FileText,
  RefreshCw,
  Sun,
  Moon,
  Building2,
  ArrowLeft,
  ArrowDown,
  Tag,
  ShieldCheck,
  ChevronDown,
  UserCheck,
  Inbox,
} from "lucide-react";
import { useAuthStore } from "../features/auth/useAuthStore";
import { useThemeStore } from "../features/theme/useThemeStore";
import { useDepartments } from "../features/departments/useDepartments";
import {
  useTickets,
  useCreateTicket,
  type Ticket,
} from "../features/tickets/useTickets";

type FilterStatus = "ALL" | "PENDING" | "DONE";
type MobileTab = "INBOX" | "CREATE";

export const DashboardPage: React.FC = () => {
  const { username, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === "dark";

  const { data: departments = [], isLoading: deptLoading } = useDepartments();
  const {
    data: tickets = [],
    isLoading: ticketsLoading,
    isFetching,
    refetch,
  } = useTickets();
  const createTicket = useCreateTicket();

  const [selectedDeptId, setSelectedDeptId] = useState<number | "">("");
  const [selectedTopicId, setSelectedTopicId] = useState<number | "">("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [lastCreatedTicket, setLastCreatedTicket] = useState<Ticket | null>(
    null,
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(
    new Date().toLocaleTimeString("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  );

  // UX States: فیلتر کارتابل و تب موبایل
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("ALL");
  const [mobileTab, setMobileTab] = useState<MobileTab>("INBOX");

  const selectedDept = departments.find((d) => d.id === Number(selectedDeptId));
  const availableTopics = selectedDept?.topics || [];

  const filteredTickets = useMemo(() => {
    if (statusFilter === "PENDING") {
      return tickets.filter(
        (t) => t.status === "OPEN" || t.status === "IN_PROGRESS",
      );
    }
    if (statusFilter === "DONE") {
      return tickets.filter(
        (t) => t.status === "RESOLVED" || t.status === "CLOSED",
      );
    }
    return tickets;
  }, [tickets, statusFilter]);

  const pendingCount = useMemo(
    () =>
      tickets.filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS")
        .length,
    [tickets],
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setTimeout(() => {
      setIsRefreshing(false);
      setLastSyncedAt(
        new Date().toLocaleTimeString("fa-IR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
    }, 500);
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeptId) return;

    const created = await createTicket.mutateAsync({
      department: Number(selectedDeptId),
      topic: selectedTopicId ? Number(selectedTopicId) : null,
      title,
      description,
    });

    setLastCreatedTicket(created);
    setTitle("");
    setDescription("");
    setSelectedTopicId("");
    setLastSyncedAt(
      new Date().toLocaleTimeString("fa-IR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    );
  };

  const getStatusBadge = (status: Ticket["status"]) => {
    const styles = {
      OPEN: isDark
        ? "bg-amber-500/10 text-amber-300 border-amber-500/25"
        : "bg-amber-100/70 text-amber-800 border-amber-300/80",
      IN_PROGRESS: isDark
        ? "bg-sky-500/10 text-sky-300 border-sky-500/25"
        : "bg-sky-100/70 text-sky-800 border-sky-300/80",
      RESOLVED: isDark
        ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/25"
        : "bg-emerald-100/70 text-emerald-800 border-emerald-300/80",
      CLOSED: isDark
        ? "bg-slate-500/10 text-slate-400 border-slate-500/25"
        : "bg-slate-200/70 text-slate-700 border-slate-300",
    };
    const labels = {
      OPEN: "در انتظار بررسی واحد",
      IN_PROGRESS: "در حال رسیدگی کارشناس",
      RESOLVED: "پاسخ داده شده",
      CLOSED: "بسته شده",
    };
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold border whitespace-nowrap ${styles[status]}`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
        {labels[status]}
      </span>
    );
  };

  const getStepProgress = (status: Ticket["status"]) => {
    switch (status) {
      case "OPEN":
        return 1;
      case "IN_PROGRESS":
        return 2;
      case "RESOLVED":
      case "CLOSED":
        return 3;
      default:
        return 1;
    }
  };

  const spinning = isRefreshing || isFetching;

  return (
    <div
      className={`min-h-screen relative overflow-x-hidden transition-colors duration-300 ${
        isDark ? "bg-[#090D16] text-slate-100" : "bg-[#F2F4F8] text-slate-800"
      }`}
    >
      {/* نور محیطی بسیار ملایم برای جلوگیری از خستگی چشم */}
      <div
        className={`fixed top-0 right-1/4 w-[350px] sm:w-[550px] h-[350px] sm:h-[550px] rounded-full blur-[160px] pointer-events-none ${
          isDark ? "bg-indigo-600/10" : "bg-indigo-300/20"
        }`}
      />
      <div
        className={`fixed bottom-0 left-1/4 w-[350px] sm:w-[550px] h-[350px] sm:h-[550px] rounded-full blur-[160px] pointer-events-none ${
          isDark ? "bg-cyan-500/8" : "bg-sky-300/20"
        }`}
      />

      {/* Top Enterprise Header (بهینه‌شده برای موبایل و دسکتاپ) */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-xl transition-colors duration-300 ${
          isDark
            ? "border-slate-800/80 bg-[#090D16]/85"
            : "border-slate-200/90 bg-[#FAFBFD]/90 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2">
          {/* برند و لوگو */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center shadow-md shadow-indigo-500/20">
              <Layers className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1
                  className={`font-bold text-sm sm:text-lg tracking-tight truncate ${
                    isDark ? "text-slate-100" : "text-slate-800"
                  }`}
                >
                  پورتال پشتیبانی دانشگاه نوشیروانی
                </h1>
                <span
                  className={`hidden md:inline-block text-[11px] px-2.5 py-0.5 rounded-full border font-medium shrink-0 ${
                    isDark
                      ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/30"
                      : "bg-indigo-50/80 text-indigo-700 border-indigo-200"
                  }`}
                >
                  Enterprise
                </span>
              </div>
              <p
                className={`text-[11px] sm:text-xs truncate mt-0.5 ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                سامانه متمرکز ثبت، ارجاع و رهگیری درخواست‌های دانشجویی
              </p>
            </div>
          </div>

          {/* کنترل‌های کاربری سمت چپ */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* دکمه تغییر تم روز و شب */}
            <button
              onClick={toggleTheme}
              className={`flex items-center justify-center gap-2 h-10 px-3 sm:px-3.5 rounded-xl sm:rounded-2xl border text-xs font-medium transition cursor-pointer ${
                isDark
                  ? "bg-slate-800/70 hover:bg-slate-800 border-slate-700/80 text-amber-300"
                  : "bg-slate-100 hover:bg-slate-200/70 border-slate-200/90 text-slate-700"
              }`}
              title="تغییر حالت مطالعه (روز / شب)"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="hidden sm:inline">حالت روز</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span className="hidden sm:inline">حالت شب</span>
                </>
              )}
            </button>

            {/* بج کاربر فعال */}
            <div
              className={`h-10 px-3 sm:px-4 rounded-xl sm:rounded-2xl border text-xs flex items-center gap-2 ${
                isDark
                  ? "bg-slate-800/50 border-slate-700/80"
                  : "bg-slate-100/90 border-slate-200/90"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span
                className={`hidden md:inline ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                کاربر:
              </span>
              <span
                className={`font-bold max-w-[80px] sm:max-w-none truncate ${
                  isDark ? "text-slate-100" : "text-slate-800"
                }`}
              >
                {username}
              </span>
            </div>

            {/* دکمه خروج */}
            <button
              onClick={logout}
              className={`h-10 w-10 flex items-center justify-center rounded-xl sm:rounded-2xl border transition cursor-pointer ${
                isDark
                  ? "bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/20 text-rose-300"
                  : "bg-rose-50 hover:bg-rose-100/80 border-rose-200/80 text-rose-600"
              }`}
              title="خروج از حساب کاربری"
            >
              <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8 relative z-10">
        {/* کارت‌های آماری (KPI): چیدمان فشرده در موبایل و استاندارد در دسکتاپ */}
        <section className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          <div
            className={`col-span-1 border rounded-2xl sm:rounded-3xl p-4 sm:p-6 flex items-center justify-between transition-colors ${
              isDark
                ? "bg-[#111726]/90 border-slate-800/90"
                : "bg-[#FAFBFD] border-slate-200/80 shadow-xs"
            }`}
          >
            <div>
              <p
                className={`text-[11px] sm:text-xs font-medium ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                کل درخواست‌های شما
              </p>
              <p
                className={`text-2xl sm:text-3xl font-black mt-1 sm:mt-2 ${
                  isDark ? "text-white" : "text-slate-800"
                }`}
              >
                {tickets.length}
              </p>
              <span
                className={`hidden sm:inline-block text-[11px] mt-1 ${
                  isDark ? "text-indigo-400" : "text-indigo-600"
                }`}
              >
                ثبت‌شده در کارتابل جامع
              </span>
            </div>
            <div
              className={`w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl border flex items-center justify-center shrink-0 ${
                isDark
                  ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-400"
                  : "bg-indigo-50/80 border-indigo-200/70 text-indigo-600"
              }`}
            >
              <FolderKanban className="w-5 h-5 sm:w-7 sm:h-7" />
            </div>
          </div>

          <div
            className={`col-span-1 border rounded-2xl sm:rounded-3xl p-4 sm:p-6 flex items-center justify-between transition-colors ${
              isDark
                ? "bg-[#111726]/90 border-slate-800/90"
                : "bg-[#FAFBFD] border-slate-200/80 shadow-xs"
            }`}
          >
            <div>
              <p
                className={`text-[11px] sm:text-xs font-medium ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                در جریان رسیدگی
              </p>
              <p
                className={`text-2xl sm:text-3xl font-black mt-1 sm:mt-2 ${
                  isDark ? "text-amber-400" : "text-amber-600"
                }`}
              >
                {pendingCount}
              </p>
              <span
                className={`hidden sm:inline-block text-[11px] mt-1 ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                در کارتابل واحدهای مسئول
              </span>
            </div>
            <div
              className={`w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl border flex items-center justify-center shrink-0 ${
                isDark
                  ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                  : "bg-amber-50/80 border-amber-200/70 text-amber-600"
              }`}
            >
              <Clock className="w-5 h-5 sm:w-7 sm:h-7" />
            </div>
          </div>

          <div
            className={`col-span-2 lg:col-span-1 border rounded-2xl sm:rounded-3xl p-4 sm:p-6 flex items-center justify-between transition-colors ${
              isDark
                ? "bg-[#111726]/90 border-slate-800/90"
                : "bg-[#FAFBFD] border-slate-200/80 shadow-xs"
            }`}
          >
            <div>
              <p
                className={`text-[11px] sm:text-xs font-medium ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                واحدهای پاسخ‌گو در سامانه
              </p>
              <p
                className={`text-2xl sm:text-3xl font-black mt-1 sm:mt-2 ${
                  isDark ? "text-emerald-400" : "text-emerald-600"
                }`}
              >
                {departments.length}
              </p>
              <span
                className={`text-[11px] mt-0.5 sm:mt-1 inline-block ${
                  isDark ? "text-emerald-400/80" : "text-emerald-700"
                }`}
              >
                بهستان، تغذیه و امور دانشجویی
              </span>
            </div>
            <div
              className={`w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl border flex items-center justify-center shrink-0 ${
                isDark
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                  : "bg-emerald-50/80 border-emerald-200/70 text-emerald-600"
              }`}
            >
              <CheckCircle2 className="w-5 h-5 sm:w-7 sm:h-7" />
            </div>
          </div>
        </section>

        {/* نوار سوییچ سریع مخصوص موبایل و تبلت (UX عالی برای صفحات کوچک) */}
        <div
          className={`flex lg:hidden p-1.5 rounded-2xl border ${
            isDark
              ? "bg-[#111726] border-slate-800"
              : "bg-slate-200/70 border-slate-300/60"
          }`}
        >
          <button
            type="button"
            onClick={() => setMobileTab("INBOX")}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
              mobileTab === "INBOX"
                ? isDark
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-[#FAFBFD] text-indigo-700 shadow-xs"
                : isDark
                  ? "text-slate-400"
                  : "text-slate-600"
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>کارتابل رهگیری ({tickets.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("CREATE")}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
              mobileTab === "CREATE"
                ? isDark
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-[#FAFBFD] text-indigo-700 shadow-xs"
                : isDark
                  ? "text-slate-400"
                  : "text-slate-600"
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>ثبت درخواست جدید</span>
          </button>
        </div>

        {/* فضای کاری اصلی (در دسکتاپ ۱۲ ستونه، در موبایل مبتنی بر تب) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* ستون فرم ثبت تیکت جدید */}
          <section
            className={`lg:col-span-5 border rounded-2xl sm:rounded-3xl p-5 sm:p-7 transition-colors ${
              mobileTab === "CREATE" ? "block" : "hidden lg:block"
            } ${
              isDark
                ? "bg-[#111726]/90 border-slate-800/90 shadow-xl"
                : "bg-[#FAFBFD] border-slate-200/90 shadow-sm"
            }`}
          >
            <div className="flex items-center gap-3 mb-6">
              <div
                className={`p-2.5 rounded-xl shrink-0 ${
                  isDark
                    ? "bg-indigo-500/15 text-indigo-400"
                    : "bg-indigo-100/80 text-indigo-700"
                }`}
              >
                <PlusCircle className="w-5 h-5" />
              </div>
              <div>
                <h2
                  className={`font-bold text-sm sm:text-base ${
                    isDark ? "text-white" : "text-slate-800"
                  }`}
                >
                  ثبت درخواست پشتیبانی جدید
                </h2>
                <p
                  className={`text-xs mt-0.5 ${
                    isDark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  واحد مقصد را انتخاب کنید تا درخواست مستقیماً به کارتابل همان
                  واحد ارسال شود
                </p>
              </div>
            </div>

            {lastCreatedTicket && (
              <div
                className={`mb-6 p-4 rounded-2xl border text-xs space-y-2.5 ${
                  isDark
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-200"
                    : "bg-emerald-50/90 border-emerald-300/80 text-emerald-900"
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-bold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    تیکت با موفقیت ثبت و به واحد مربوطه ارجاع شد!
                  </span>
                  <span
                    className={`font-mono font-bold px-2.5 py-1 rounded-lg ${
                      isDark
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-emerald-200/70 text-emerald-950"
                    }`}
                  >
                    {lastCreatedTicket.tracking_code}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span
                    className={isDark ? "text-slate-300" : "text-emerald-800"}
                  >
                    وضعیت فعلی را می‌توانید در کارتابل رهگیری مشاهده کنید.
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileTab("INBOX")}
                    className="lg:hidden font-bold underline text-emerald-600 dark:text-emerald-300"
                  >
                    مشاهده در کارتابل ←
                  </button>
                </div>
              </div>
            )}

            <form
              onSubmit={handleCreateTicket}
              className="space-y-4 sm:space-y-5"
            >
              {/* فیلد ۱: انتخاب واحد */}
              <div>
                <label
                  className={`block text-xs font-semibold mb-2 ${
                    isDark ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  ۱. واحد دانشگاهی مسئول (گیرنده مستقیم درخواست)
                </label>
                <div className="relative">
                  <select
                    required
                    value={selectedDeptId}
                    onChange={(e) => {
                      setSelectedDeptId(
                        e.target.value ? Number(e.target.value) : "",
                      );
                      setSelectedTopicId("");
                    }}
                    className={`w-full appearance-none border focus:border-indigo-500 rounded-xl sm:rounded-2xl pl-10 pr-4 py-3 text-base sm:text-sm outline-none transition ${
                      isDark
                        ? "bg-[#0B0F19] border-slate-700/80 text-slate-100"
                        : "bg-[#F3F4F8] border-slate-300/90 text-slate-800 focus:bg-white"
                    }`}
                  >
                    <option value="">
                      {deptLoading
                        ? "در حال دریافت لیست واحدها..."
                        : "انتخاب سامانه یا واحد دانشگاهی..."}
                    </option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* فیلد ۲: انتخاب موضوع */}
              <div>
                <label
                  className={`block text-xs font-semibold mb-2 ${
                    isDark ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  ۲. موضوع دسته‌بندی درخواست
                </label>
                <div className="relative">
                  <select
                    value={selectedTopicId}
                    onChange={(e) =>
                      setSelectedTopicId(
                        e.target.value ? Number(e.target.value) : "",
                      )
                    }
                    disabled={!selectedDeptId}
                    className={`w-full appearance-none border focus:border-indigo-500 disabled:opacity-45 rounded-xl sm:rounded-2xl pl-10 pr-4 py-3 text-base sm:text-sm outline-none transition ${
                      isDark
                        ? "bg-[#0B0F19] border-slate-700/80 text-slate-100"
                        : "bg-[#F3F4F8] border-slate-300/90 text-slate-800 focus:bg-white"
                    }`}
                  >
                    <option value="">
                      {selectedDeptId
                        ? "انتخاب موضوع زیرمجموعه (اختیاری)..."
                        : "ابتدا واحد مسئول را در گام ۱ انتخاب کنید"}
                    </option>
                    {availableTopics.map((topic) => (
                      <option key={topic.id} value={topic.id}>
                        {topic.title}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* فیلد ۳: عنوان */}
              <div>
                <label
                  className={`block text-xs font-semibold mb-2 ${
                    isDark ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  ۳. عنوان خلاصه مشکل
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: عدم نمایش دروس انتخابی در سامانه بهستان"
                  className={`w-full border focus:border-indigo-500 rounded-xl sm:rounded-2xl px-4 py-3 text-base sm:text-sm outline-none transition ${
                    isDark
                      ? "bg-[#0B0F19] border-slate-700/80 text-slate-100 placeholder:text-slate-500"
                      : "bg-[#F3F4F8] border-slate-300/90 text-slate-800 placeholder:text-slate-400 focus:bg-white"
                  }`}
                />
              </div>

              {/* فیلد ۴: توضیحات */}
              <div>
                <label
                  className={`block text-xs font-semibold mb-2 ${
                    isDark ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  ۴. شرح کامل درخواست و جزئیات پیگیری
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="لطفاً کد درس، متن خطا یا توضیحات لازم را بنویسید تا کارشناس واحد سریع‌تر رسیدگی کند..."
                  className={`w-full border focus:border-indigo-500 rounded-xl sm:rounded-2xl p-4 text-base sm:text-sm leading-relaxed outline-none resize-none transition ${
                    isDark
                      ? "bg-[#0B0F19] border-slate-700/80 text-slate-100 placeholder:text-slate-500"
                      : "bg-[#F3F4F8] border-slate-300/90 text-slate-800 placeholder:text-slate-400 focus:bg-white"
                  }`}
                />
              </div>

              <button
                type="submit"
                disabled={createTicket.isPending}
                className="w-full h-12 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-50 text-white text-sm font-bold rounded-xl sm:rounded-2xl shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>
                  {createTicket.isPending
                    ? "در حال ثبت و ارجاع به واحد..."
                    : "ثبت رسمی و ارسال مستقیم به واحد"}
                </span>
              </button>
            </form>
          </section>

          {/* ستون کارتابل زنده تیکت‌ها */}
          <section
            className={`lg:col-span-7 border rounded-2xl sm:rounded-3xl p-5 sm:p-7 flex flex-col transition-colors ${
              mobileTab === "INBOX" ? "flex" : "hidden lg:flex"
            } ${
              isDark
                ? "bg-[#111726]/90 border-slate-800/90 shadow-xl"
                : "bg-[#FAFBFD] border-slate-200/90 shadow-sm"
            }`}
          >
            {/* هدر کارتابل */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div className="flex items-center gap-3">
                <div
                  className={`p-2.5 rounded-xl shrink-0 ${
                    isDark
                      ? "bg-cyan-500/15 text-cyan-400"
                      : "bg-cyan-100/80 text-cyan-700"
                  }`}
                >
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h2
                    className={`font-bold text-sm sm:text-base ${
                      isDark ? "text-white" : "text-slate-800"
                    }`}
                  >
                    کارتابل رهگیری درخواست‌ها و واحد رسیدگی‌کننده
                  </h2>
                  <p
                    className={`text-xs mt-0.5 ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    آخرین بروزرسانی اطلاعات: ساعت {lastSyncedAt}
                  </p>
                </div>
              </div>

              <button
                onClick={handleRefresh}
                disabled={spinning}
                className={`self-end sm:self-auto flex items-center gap-2 h-9 px-3.5 rounded-xl border text-xs font-medium transition cursor-pointer disabled:opacity-60 ${
                  isDark
                    ? "bg-slate-800/70 hover:bg-slate-800 border-slate-700 text-slate-200"
                    : "bg-[#F2F4F8] hover:bg-slate-200/70 border-slate-300/80 text-slate-700"
                }`}
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 transition-transform ${
                    spinning ? "animate-spin text-cyan-500" : ""
                  }`}
                />
                <span>{spinning ? "در حال بروزرسانی..." : "بروزرسانی"}</span>
              </button>
            </div>

            {/* فیلتر سریع وضعیت‌ها (UX Filter Pills) */}
            <div
              className={`flex items-center gap-1.5 p-1.5 rounded-xl mb-5 border overflow-x-auto ${
                isDark
                  ? "bg-[#0B0F19] border-slate-800/80"
                  : "bg-[#F2F4F8] border-slate-200/90"
              }`}
            >
              {[
                { id: "ALL", label: `همه درخواست‌ها (${tickets.length})` },
                { id: "PENDING", label: `در جریان رسیدگی (${pendingCount})` },
                {
                  id: "DONE",
                  label: `پاسخ داده شده (${tickets.length - pendingCount})`,
                },
              ].map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id as FilterStatus)}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                      active
                        ? isDark
                          ? "bg-slate-800 text-white shadow-xs"
                          : "bg-[#FAFBFD] text-indigo-700 shadow-xs border border-slate-200/60"
                        : isDark
                          ? "text-slate-400 hover:text-slate-200"
                          : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* لیست کارت‌های تیکت */}
            {ticketsLoading ? (
              <div className="flex-1 flex items-center justify-center text-sm text-slate-400 py-16">
                در حال دریافت اطلاعات کارتابل از سرور...
              </div>
            ) : filteredTickets.length === 0 ? (
              <div
                className={`flex-1 flex flex-col items-center justify-center text-center py-14 px-4 border border-dashed rounded-2xl ${
                  isDark ? "border-slate-800" : "border-slate-300"
                }`}
              >
                <Hash className="w-10 h-10 text-slate-400 mb-3" />
                <p
                  className={`text-sm font-semibold ${
                    isDark ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  درخواستی در این بخش یافت نشد
                </p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
                  برای ارسال درخواست جدید به واحدهای دانشگاه، از فرم ثبت درخواست
                  استفاده کنید.
                </p>
                <button
                  type="button"
                  onClick={() => setMobileTab("CREATE")}
                  className="mt-4 lg:hidden px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                >
                  + ثبت درخواست جدید
                </button>
              </div>
            ) : (
              <div className="space-y-4 overflow-y-auto max-h-[640px] pl-1">
                {filteredTickets.map((ticket) => {
                  const step = getStepProgress(ticket.status);
                  return (
                    <article
                      key={ticket.id}
                      className={`group p-4 sm:p-5 rounded-2xl border transition-all ${
                        isDark
                          ? "bg-[#0B0F19]/90 hover:bg-[#0B0F19] border-slate-800/90 hover:border-indigo-500/40"
                          : "bg-[#F4F6FA]/85 hover:bg-white border-slate-200/90 hover:border-indigo-300 hover:shadow-sm"
                      }`}
                    >
                      {/* هدر کارت: کد رهگیری و وضعیت */}
                      <div className="flex items-center justify-between gap-2 flex-wrap mb-3.5">
                        <span
                          className={`font-mono text-xs font-bold px-3 py-1 rounded-lg border ${
                            isDark
                              ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/25"
                              : "bg-indigo-50 text-indigo-800 border-indigo-200/80"
                          }`}
                        >
                          کد رهگیری: {ticket.tracking_code}
                        </span>
                        {getStatusBadge(ticket.status)}
                      </div>

                      {/* باکس فوق شفاف مسیر ارجاع و واحد تحویل‌گیرنده (کاملاً ریسپانسیو) */}
                      <div
                        className={`p-3 sm:p-3.5 rounded-xl border mb-4 ${
                          isDark
                            ? "bg-indigo-950/20 border-indigo-500/20"
                            : "bg-indigo-50/55 border-indigo-200/70"
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                          {/* واحد تحویل‌گیرنده */}
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`p-2 rounded-lg shrink-0 ${
                                isDark
                                  ? "bg-indigo-500/20 text-indigo-300"
                                  : "bg-indigo-600 text-white"
                              }`}
                            >
                              <Building2 className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <span
                                className={`text-[11px] block ${
                                  isDark ? "text-slate-400" : "text-slate-500"
                                }`}
                              >
                                واحد تحویل‌گیرنده درخواست شما:
                              </span>
                              <span
                                className={`text-xs sm:text-sm font-extrabold truncate block ${
                                  isDark ? "text-indigo-200" : "text-indigo-950"
                                }`}
                              >
                                {ticket.department?.name ||
                                  "واحد مرکزی دانشگاه"}
                              </span>
                            </div>
                          </div>

                          {/* فلش جهت ارجاع (افقی در دسکتاپ، عمودی در موبایل) */}
                          <ArrowLeft
                            className={`hidden sm:block w-4 h-4 shrink-0 ${
                              isDark ? "text-indigo-400" : "text-indigo-500"
                            }`}
                          />
                          <ArrowDown
                            className={`sm:hidden w-3.5 h-3.5 mr-2 ${
                              isDark ? "text-indigo-400" : "text-indigo-500"
                            }`}
                          />

                          {/* موضوع و میز خدمت */}
                          <div
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs ${
                              isDark
                                ? "bg-[#090D16]/90 border-slate-800 text-slate-300"
                                : "bg-[#FAFBFD] border-slate-200/90 text-slate-700"
                            }`}
                          >
                            <Tag className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                            <span className="truncate">
                              میز خدمت:{" "}
                              <strong className="font-bold">
                                {ticket.topic?.title || "بررسی عمومی کارشناس"}
                              </strong>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* عنوان و متن تیکت با فاصله‌گذاری استاندارد */}
                      <h3
                        className={`font-bold text-sm sm:text-base leading-snug ${
                          isDark ? "text-slate-100" : "text-slate-800"
                        }`}
                      >
                        {ticket.title}
                      </h3>
                      <p
                        className={`text-xs sm:text-sm mt-1.5 leading-relaxed ${
                          isDark ? "text-slate-400" : "text-slate-600"
                        }`}
                      >
                        {ticket.description}
                      </p>

                      {/* نوار مرحله‌ای رهگیری وضعیت (Pipeline) */}
                      <div
                        className={`mt-4 pt-3.5 border-t border-dashed ${
                          isDark ? "border-slate-800" : "border-slate-300/80"
                        }`}
                      >
                        <div className="grid grid-cols-3 gap-1 text-[10px] sm:text-[11px] mb-2">
                          <span
                            className={`font-semibold flex items-center gap-1 truncate ${
                              step >= 1
                                ? isDark
                                  ? "text-emerald-400"
                                  : "text-emerald-700"
                                : "text-slate-400"
                            }`}
                          >
                            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">
                              ۱. ثبت در {ticket.department?.name || "واحد"}
                            </span>
                          </span>

                          <span
                            className={`text-center truncate ${
                              step >= 2
                                ? isDark
                                  ? "text-cyan-400 font-semibold"
                                  : "text-cyan-700 font-semibold"
                                : "text-slate-400"
                            }`}
                          >
                            ۲. بررسی کارشناس
                          </span>

                          <span
                            className={`text-left truncate ${
                              step >= 3
                                ? isDark
                                  ? "text-emerald-400 font-semibold"
                                  : "text-emerald-700 font-semibold"
                                : "text-slate-400"
                            }`}
                          >
                            ۳. ثبت پاسخ نهایی
                          </span>
                        </div>

                        <div
                          className={`w-full h-1.5 rounded-full overflow-hidden ${
                            isDark ? "bg-slate-800" : "bg-slate-200/90"
                          }`}
                        >
                          <div
                            className="h-full bg-gradient-to-l from-emerald-500 via-cyan-500 to-indigo-600 transition-all duration-500"
                            style={{ width: `${(step / 3) * 100}%` }}
                          />
                        </div>
                      </div>

                      {/* فوتر کارت */}
                      <div
                        className={`mt-3 pt-2 flex items-center justify-between gap-2 flex-wrap text-[11px] ${
                          isDark ? "text-slate-400" : "text-slate-500"
                        }`}
                      >
                        <span>
                          زمان ثبت:{" "}
                          {new Date(ticket.created_at).toLocaleString("fa-IR")}
                        </span>
                        <span
                          className={`font-semibold flex items-center gap-1 ${
                            isDark ? "text-emerald-400" : "text-emerald-700"
                          }`}
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          تحویل شده به کارتابل{" "}
                          {ticket.department?.name || "واحد"}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
