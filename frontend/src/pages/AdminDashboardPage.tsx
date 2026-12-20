import React, { useState, useMemo, useEffect } from "react";
import {
  Shield,
  Building2,
  Tag,
  MessageSquare,
  Send,
  Search,
  CheckCircle2,
  Clock,
  FolderKanban,
  History,
  Trash2,
  Plus,
  RefreshCw,
  Sun,
  Moon,
  LogOut,
  ArrowRight,
  Mail,
  Calendar,
  User,
  ArrowLeftRight,
  Eye,
  Inbox,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { useAuthStore } from "../features/auth/useAuthStore";
import { useThemeStore } from "../features/theme/useThemeStore";
import {
  useDepartments,
  useCreateDepartment,
  useDeleteDepartment,
  useCreateTopic,
  useDeleteTopic,
} from "../features/departments/useDepartments";
import {
  useTickets,
  useReplyTicket,
  useRouteTicket,
  type Ticket,
} from "../features/tickets/useTickets";

interface AdminDashboardPageProps {
  onSwitchToStudentView?: () => void;
}

type AdminTab = "TICKETS" | "CATEGORIES";

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  onSwitchToStudentView,
}) => {
  const { username, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === "dark";

  const { data: departments = [] } = useDepartments();
  const {
    data: tickets = [],
    isLoading: ticketsLoading,
    isFetching,
    refetch,
  } = useTickets();

  const replyTicket = useReplyTicket();
  const routeTicket = useRouteTicket();
  const createDepartment = useCreateDepartment();
  const deleteDepartment = useDeleteDepartment();
  const createTopic = useCreateTopic();
  const deleteTopic = useDeleteTopic();

  // Navigation & Filters
  const [activeTab, setActiveTab] = useState<AdminTab>("TICKETS");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDept, setFilterDept] = useState<number | "ALL">("ALL");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  // Ticket Inspector State
  const [routeDeptId, setRouteDeptId] = useState<number | "">("");
  const [routeTopicId, setRouteTopicId] = useState<number | "">("");
  const [routeStatus, setRouteStatus] = useState<Ticket["status"]>("OPEN");
  const [replyText, setReplyText] = useState("");
  const [autoResolveOnReply, setAutoResolveOnReply] = useState(true);

  // Categories Manager State
  const [newDeptName, setNewDeptName] = useState("");
  const [newDeptDesc, setNewDeptDesc] = useState("");
  const [topicInputs, setTopicInputs] = useState<Record<number, string>>({});
  const [categoryError, setCategoryError] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    setTimeout(() => setFeedbackToast(null), 3200);
  };

  // Filtered tickets
  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const matchesDept =
        filterDept === "ALL" || t.department?.id === filterDept;
      const matchesStatus =
        filterStatus === "ALL" || t.status === filterStatus;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        t.tracking_code.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        (t.student_info?.username || "").toLowerCase().includes(q);
      return matchesDept && matchesStatus && matchesSearch;
    });
  }, [tickets, filterDept, filterStatus, searchQuery]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) || null,
    [tickets, selectedTicketId],
  );

  // Sync inspector fields when selected ticket changes
  useEffect(() => {
    if (selectedTicket) {
      setRouteDeptId(selectedTicket.department?.id || "");
      setRouteTopicId(selectedTicket.topic?.id || "");
      setRouteStatus(selectedTicket.status);
    }
  }, [selectedTicket]);

  const routeAvailableTopics = useMemo(() => {
    const dept = departments.find((d) => d.id === Number(routeDeptId));
    return dept?.topics || [];
  }, [departments, routeDeptId]);

  // Stats
  const stats = useMemo(
    () => ({
      total: tickets.length,
      open: tickets.filter((t) => t.status === "OPEN").length,
      inProgress: tickets.filter((t) => t.status === "IN_PROGRESS").length,
      resolved: tickets.filter(
        (t) => t.status === "RESOLVED" || t.status === "CLOSED",
      ).length,
    }),
    [tickets],
  );

  const handleSaveRoute = async () => {
    if (!selectedTicket || !routeDeptId) return;
    await routeTicket.mutateAsync({
      ticketId: selectedTicket.id,
      department: Number(routeDeptId),
      topic: routeTopicId ? Number(routeTopicId) : null,
      status: routeStatus,
    });
    showToast("تغییرات ارجاع و وضعیت با موفقیت ذخیره و در تاریخچه ثبت شد.");
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    await replyTicket.mutateAsync({
      ticketId: selectedTicket.id,
      message: replyText.trim(),
      status: autoResolveOnReply ? "RESOLVED" : "IN_PROGRESS",
    });
    setReplyText("");
    showToast("پاسخ شما ارسال شد و برای دانشجو قابل مشاهده است.");
  };

  const handleAddDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    setCategoryError(null);
    if (!newDeptName.trim()) return;
    try {
      await createDepartment.mutateAsync({
        name: newDeptName.trim(),
        description: newDeptDesc.trim() || "واحد پشتیبانی دانشگاه",
      });
      setNewDeptName("");
      setNewDeptDesc("");
      showToast("واحد دانشگاهی جدید با موفقیت اضافه شد.");
    } catch {
      setCategoryError("این نام واحد قبلاً ثبت شده یا اطلاعات نامعتبر است.");
    }
  };

  const handleAddTopic = async (deptId: number) => {
    const title = (topicInputs[deptId] || "").trim();
    if (!title) return;
    await createTopic.mutateAsync({ department: deptId, title });
    setTopicInputs((prev) => ({ ...prev, [deptId]: "" }));
    showToast("موضوع جدید به واحد اضافه شد.");
  };

  const handleDeleteDept = async (deptId: number) => {
    setCategoryError(null);
    try {
      await deleteDepartment.mutateAsync(deptId);
      showToast("واحد حذف شد.");
    } catch {
      setCategoryError(
        "امکان حذف این واحد وجود ندارد زیرا تیکت‌هایی به آن متصل هستند.",
      );
    }
  };

  const getStatusBadge = (status: Ticket["status"]) => {
    const styles = {
      OPEN: isDark
        ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
        : "bg-amber-100/80 text-amber-800 border-amber-300",
      IN_PROGRESS: isDark
        ? "bg-sky-500/15 text-sky-300 border-sky-500/30"
        : "bg-sky-100/80 text-sky-800 border-sky-300",
      RESOLVED: isDark
        ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
        : "bg-emerald-100/80 text-emerald-800 border-emerald-300",
      CLOSED: isDark
        ? "bg-slate-500/15 text-slate-400 border-slate-500/30"
        : "bg-slate-200 text-slate-700 border-slate-300",
    };
    const labels = {
      OPEN: "در انتظار بررسی",
      IN_PROGRESS: "در حال رسیدگی",
      RESOLVED: "پاسخ داده شده",
      CLOSED: "بسته شده",
    };
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap ${styles[status]}`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
        {labels[status]}
      </span>
    );
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark ? "bg-[#090D16] text-slate-100" : "bg-[#F2F4F8] text-slate-800"
      }`}
    >
      {/* Toast Notification */}
      {feedbackToast && (
        <div className="fixed bottom-6 left-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-emerald-600 text-white text-xs font-bold shadow-2xl shadow-emerald-600/30 animate-bounce">
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>{feedbackToast}</span>
        </div>
      )}

      {/* Header */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-xl ${
          isDark
            ? "border-slate-800/90 bg-[#090D16]/90"
            : "border-slate-200 bg-[#FAFBFD]/90 shadow-xs"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-600/25">
              <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-sm sm:text-lg truncate">
                  مرکز فرماندهی و مدیریت پشتیبانی
                </h1>
                <span
                  className={`hidden sm:inline-block text-[11px] px-2.5 py-0.5 rounded-full font-bold border ${
                    isDark
                      ? "bg-violet-500/15 text-violet-300 border-violet-500/30"
                      : "bg-violet-50 text-violet-700 border-violet-200"
                  }`}
                >
                  Admin Console
                </span>
              </div>
              <p
                className={`text-[11px] sm:text-xs truncate ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                بررسی تیکت‌ها، ارجاع بین واحدها، پاسخ‌گویی و مدیریت دسته‌بندی‌ها
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onSwitchToStudentView && (
              <button
                onClick={onSwitchToStudentView}
                className={`h-9 sm:h-10 px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                  isDark
                    ? "bg-indigo-500/10 hover:bg-indigo-500/20 border-indigo-500/30 text-indigo-300"
                    : "bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-700"
                }`}
                title="مشاهده نمای دانشجو"
              >
                <Eye className="w-4 h-4" />
                <span className="hidden md:inline">نمای دانشجو</span>
              </button>
            )}

            <button
              onClick={toggleTheme}
              className={`h-9 sm:h-10 px-3 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                isDark
                  ? "bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-amber-300"
                  : "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700"
              }`}
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-600" />
              )}
            </button>

            <div
              className={`hidden sm:flex h-10 px-3.5 rounded-xl border text-xs items-center gap-2 ${
                isDark
                  ? "bg-slate-800/60 border-slate-700"
                  : "bg-slate-100 border-slate-200"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
              <span className="font-bold">{username}</span>
            </div>

            <button
              onClick={logout}
              className={`h-9 sm:h-10 w-9 sm:w-10 flex items-center justify-center rounded-xl border transition cursor-pointer ${
                isDark
                  ? "bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/20 text-rose-300"
                  : "bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600"
              }`}
              title="خروج"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Top KPI Bar & Tab Navigation */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Tabs */}
          <div
            className={`inline-flex p-1.5 rounded-2xl border self-start ${
              isDark
                ? "bg-[#111726] border-slate-800"
                : "bg-slate-200/70 border-slate-300/60"
            }`}
          >
            <button
              onClick={() => setActiveTab("TICKETS")}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
                activeTab === "TICKETS"
                  ? isDark
                    ? "bg-violet-600 text-white shadow-md"
                    : "bg-[#FAFBFD] text-violet-700 shadow-xs"
                  : isDark
                    ? "text-slate-400 hover:text-slate-200"
                    : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Inbox className="w-4 h-4" />
              <span>بررسی و ارجاع درخواست‌ها ({stats.total})</span>
            </button>

            <button
              onClick={() => setActiveTab("CATEGORIES")}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
                activeTab === "CATEGORIES"
                  ? isDark
                    ? "bg-violet-600 text-white shadow-md"
                    : "bg-[#FAFBFD] text-violet-700 shadow-xs"
                  : isDark
                    ? "text-slate-400 hover:text-slate-200"
                    : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>مدیریت واحدها و دسته‌بندی‌ها ({departments.length})</span>
            </button>
          </div>

          {/* Mini KPIs */}
          <div className="grid grid-cols-3 gap-3">
            <div
              className={`px-4 py-2.5 rounded-2xl border flex items-center gap-3 ${
                isDark
                  ? "bg-[#111726] border-slate-800"
                  : "bg-[#FAFBFD] border-slate-200"
              }`}
            >
              <Clock className="w-5 h-5 text-amber-500 shrink-0" />
              <div>
                <span className="text-[11px] text-slate-400 block">
                  در انتظار
                </span>
                <span className="text-base font-black text-amber-500">
                  {stats.open}
                </span>
              </div>
            </div>

            <div
              className={`px-4 py-2.5 rounded-2xl border flex items-center gap-3 ${
                isDark
                  ? "bg-[#111726] border-slate-800"
                  : "bg-[#FAFBFD] border-slate-200"
              }`}
            >
              <FolderKanban className="w-5 h-5 text-sky-500 shrink-0" />
              <div>
                <span className="text-[11px] text-slate-400 block">
                  در حال رسیدگی
                </span>
                <span className="text-base font-black text-sky-500">
                  {stats.inProgress}
                </span>
              </div>
            </div>

            <div
              className={`px-4 py-2.5 rounded-2xl border flex items-center gap-3 ${
                isDark
                  ? "bg-[#111726] border-slate-800"
                  : "bg-[#FAFBFD] border-slate-200"
              }`}
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              <div>
                <span className="text-[11px] text-slate-400 block">
                  پاسخ داده‌شده
                </span>
                <span className="text-base font-black text-emerald-500">
                  {stats.resolved}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* TAB 1: TICKETS MANAGEMENT (MASTER - DETAIL WORKSPACE)        */}
        {/* ============================================================ */}
        {activeTab === "TICKETS" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* ستون راست: لیست تیکت‌ها و فیلترها */}
            <section
              className={`lg:col-span-5 border rounded-3xl p-4 sm:p-5 space-y-4 ${
                selectedTicket ? "hidden lg:block" : "block"
              } ${
                isDark
                  ? "bg-[#111726]/95 border-slate-800"
                  : "bg-[#FAFBFD] border-slate-200 shadow-xs"
              }`}
            >
              {/* Search & Refresh */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="جستجو با کد رهگیری، عنوان یا نام دانشجو..."
                    className={`w-full pr-10 pl-3 py-2.5 rounded-xl border text-xs outline-none focus:border-violet-500 ${
                      isDark
                        ? "bg-[#0B0F19] border-slate-700/80 text-white placeholder:text-slate-500"
                        : "bg-[#F2F4F8] border-slate-300 text-slate-800 focus:bg-white"
                    }`}
                  />
                </div>
                <button
                  onClick={() => refetch()}
                  className={`p-2.5 rounded-xl border transition cursor-pointer ${
                    isDark
                      ? "bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-slate-300"
                      : "bg-[#F2F4F8] hover:bg-slate-200 border-slate-300 text-slate-700"
                  }`}
                  title="بروزرسانی لیست"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${isFetching ? "animate-spin text-violet-500" : ""}`}
                  />
                </button>
              </div>

              {/* Filter dropdowns */}
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={filterDept}
                  onChange={(e) =>
                    setFilterDept(
                      e.target.value === "ALL" ? "ALL" : Number(e.target.value),
                    )
                  }
                  className={`px-3 py-2 rounded-xl border text-xs outline-none ${
                    isDark
                      ? "bg-[#0B0F19] border-slate-700/80 text-slate-200"
                      : "bg-[#F2F4F8] border-slate-300 text-slate-700"
                  }`}
                >
                  <option value="ALL">همه واحدها</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className={`px-3 py-2 rounded-xl border text-xs outline-none ${
                    isDark
                      ? "bg-[#0B0F19] border-slate-700/80 text-slate-200"
                      : "bg-[#F2F4F8] border-slate-300 text-slate-700"
                  }`}
                >
                  <option value="ALL">همه وضعیت‌ها</option>
                  <option value="OPEN">در انتظار بررسی</option>
                  <option value="IN_PROGRESS">در حال رسیدگی</option>
                  <option value="RESOLVED">پاسخ داده شده</option>
                  <option value="CLOSED">بسته شده</option>
                </select>
              </div>

              {/* Tickets Queue */}
              <div className="space-y-3 max-h-[650px] overflow-y-auto pl-1">
                {ticketsLoading ? (
                  <p className="text-center text-xs text-slate-400 py-12">
                    در حال دریافت تیکت‌ها...
                  </p>
                ) : filteredTickets.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-400 border border-dashed border-slate-500/20 rounded-2xl">
                    درخواستی با این فیلتر یافت نشد.
                  </div>
                ) : (
                  filteredTickets.map((ticket) => {
                    const isSelected = selectedTicketId === ticket.id;
                    return (
                      <button
                        key={ticket.id}
                        type="button"
                        onClick={() => setSelectedTicketId(ticket.id)}
                        className={`w-full text-right p-4 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? isDark
                              ? "bg-violet-950/35 border-violet-500 shadow-lg shadow-violet-900/20"
                              : "bg-violet-50/90 border-violet-500 shadow-sm"
                            : isDark
                              ? "bg-[#0B0F19] hover:bg-slate-900 border-slate-800"
                              : "bg-[#F4F6FA] hover:bg-white border-slate-200"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-violet-500/15 text-violet-400">
                            {ticket.tracking_code}
                          </span>
                          {getStatusBadge(ticket.status)}
                        </div>
                        <h3 className="font-bold text-sm truncate">
                          {ticket.title}
                        </h3>
                        <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                          <span className="flex items-center gap-1">
                            <User className="w-3.5 h-3.5" />
                            {ticket.student_info?.username || "دانشجو"}
                          </span>
                          <span className="flex items-center gap-1 font-medium text-indigo-400">
                            <Building2 className="w-3.5 h-3.5" />
                            {ticket.department?.name}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </section>

            {/* ستون چپ: پرونده کامل تیکت، مشخصات دانشجو، ارجاع و پاسخ‌دهی */}
            <section
              className={`lg:col-span-7 border rounded-3xl p-5 sm:p-6 ${
                selectedTicket ? "block" : "hidden lg:block"
              } ${
                isDark
                  ? "bg-[#111726]/95 border-slate-800"
                  : "bg-[#FAFBFD] border-slate-200 shadow-xs"
              }`}
            >
              {!selectedTicket ? (
                <div className="h-[520px] flex flex-col items-center justify-center text-center text-slate-400">
                  <Shield className="w-12 h-12 opacity-30 mb-3" />
                  <p className="text-sm font-bold">
                    یک درخواست را از لیست انتخاب کنید
                  </p>
                  <p className="text-xs mt-1 max-w-sm">
                    با کلیک روی هر تیکت می‌توانید مشخصات کامل دانشجو، متن مشکل،
                    ابزار ارجاع به واحد دیگر، ثبت پاسخ و تاریخچه اقدامات را
                    ببینید.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Mobile Back Button & Ticket Header */}
                  <div className="flex items-start justify-between gap-3 flex-wrap pb-4 border-b border-slate-500/15">
                    <div>
                      <button
                        type="button"
                        onClick={() => setSelectedTicketId(null)}
                        className="lg:hidden mb-3 inline-flex items-center gap-1 text-xs font-bold text-violet-500"
                      >
                        <ArrowRight className="w-4 h-4" />
                        بازگشت به لیست درخواست‌ها
                      </button>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-violet-500/15 text-violet-400 border border-violet-500/30">
                          {selectedTicket.tracking_code}
                        </span>
                        {getStatusBadge(selectedTicket.status)}
                      </div>
                      <h2 className="text-base sm:text-lg font-bold mt-2">
                        {selectedTicket.title}
                      </h2>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      ثبت:{" "}
                      {new Date(selectedTicket.created_at).toLocaleString(
                        "fa-IR",
                      )}
                    </span>
                  </div>

                  {/* ۱. کارت مشخصات دانشجو */}
                  <div
                    className={`p-4 rounded-2xl border ${
                      isDark
                        ? "bg-[#0B0F19] border-slate-800"
                        : "bg-[#F2F4F8] border-slate-200/90"
                    }`}
                  >
                    <h3 className="text-xs font-bold text-violet-500 flex items-center gap-1.5 mb-3">
                      <User className="w-4 h-4" />
                      مشخصات دانشجوی ارسال‌کننده
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[11px]">
                          شناسه / نام کاربری:
                        </span>
                        <span className="font-bold">
                          {selectedTicket.student_info?.username || "نامشخص"}
                          {selectedTicket.student_info?.first_name &&
                            ` (${selectedTicket.student_info.first_name} ${selectedTicket.student_info.last_name})`}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">
                          ایمیل ثبت‌شده:
                        </span>
                        <span className="font-medium flex items-center gap-1 truncate">
                          <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          {selectedTicket.student_info?.email || "ثبت نشده"}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">
                          سوابق کاربری:
                        </span>
                        <span className="font-medium flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          مجموع تیکت‌ها:{" "}
                          <strong>
                            {selectedTicket.student_info?.total_tickets ?? 1}
                          </strong>
                        </span>
                      </div>
                    </div>

                    {/* متن اصلی مشکل دانشجو */}
                    <div
                      className={`mt-4 pt-3 border-t text-xs sm:text-sm leading-relaxed ${
                        isDark
                          ? "border-slate-800 text-slate-300"
                          : "border-slate-300/70 text-slate-700"
                      }`}
                    >
                      <span className="text-[11px] font-bold text-slate-400 block mb-1">
                        شرح مشکل دانشجو:
                      </span>
                      {selectedTicket.description}
                    </div>
                  </div>

                  {/* ۲. پنل ارجاع به واحد دیگر و تغییر وضعیت */}
                  <div
                    className={`p-4 rounded-2xl border space-y-3 ${
                      isDark
                        ? "bg-indigo-950/20 border-indigo-500/25"
                        : "bg-indigo-50/60 border-indigo-200/80"
                    }`}
                  >
                    <h3 className="text-xs font-bold text-indigo-500 flex items-center gap-1.5">
                      <ArrowLeftRight className="w-4 h-4" />
                      ارجاع بین واحدها و مدیریت وضعیت پرونده
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">
                          واحد مسئول (مقصد ارجاع)
                        </label>
                        <select
                          value={routeDeptId}
                          onChange={(e) => {
                            setRouteDeptId(
                              e.target.value ? Number(e.target.value) : "",
                            );
                            setRouteTopicId("");
                          }}
                          className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                            isDark
                              ? "bg-[#0B0F19] border-slate-700 text-white"
                              : "bg-white border-slate-300 text-slate-800"
                          }`}
                        >
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">
                          موضوع / دسته‌بندی
                        </label>
                        <select
                          value={routeTopicId}
                          onChange={(e) =>
                            setRouteTopicId(
                              e.target.value ? Number(e.target.value) : "",
                            )
                          }
                          className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                            isDark
                              ? "bg-[#0B0F19] border-slate-700 text-white"
                              : "bg-white border-slate-300 text-slate-800"
                          }`}
                        >
                          <option value="">بدون موضوع خاص</option>
                          {routeAvailableTopics.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">
                          وضعیت رسیدگی
                        </label>
                        <select
                          value={routeStatus}
                          onChange={(e) =>
                            setRouteStatus(e.target.value as Ticket["status"])
                          }
                          className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                            isDark
                              ? "bg-[#0B0F19] border-slate-700 text-white"
                              : "bg-white border-slate-300 text-slate-800"
                          }`}
                        >
                          <option value="OPEN">در انتظار بررسی</option>
                          <option value="IN_PROGRESS">در حال رسیدگی</option>
                          <option value="RESOLVED">پاسخ داده شده</option>
                          <option value="CLOSED">بسته شده</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleSaveRoute}
                        disabled={routeTicket.isPending}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer"
                      >
                        {routeTicket.isPending
                          ? "در حال ثبت..."
                          : "ثبت ارجاع و بروزرسانی وضعیت"}
                      </button>
                    </div>
                  </div>

                  {/* ۳. بخش گفت‌وگو و ارسال پاسخ */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-cyan-500" />
                      پاسخ‌ها و مکاتبات پرونده (
                      {selectedTicket.messages?.length || 0})
                    </h3>

                    <div className="space-y-2.5 max-h-60 overflow-y-auto pl-1">
                      {!selectedTicket.messages ||
                      selectedTicket.messages.length === 0 ? (
                        <p className="text-xs text-slate-400 py-4 text-center border border-dashed border-slate-500/20 rounded-xl">
                          هنوز پاسخی برای این درخواست ثبت نشده است.
                        </p>
                      ) : (
                        selectedTicket.messages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`p-3.5 rounded-2xl border text-xs ${
                              msg.is_staff_reply
                                ? isDark
                                  ? "bg-emerald-950/25 border-emerald-500/30 mr-4"
                                  : "bg-emerald-50 border-emerald-200 mr-4"
                                : isDark
                                  ? "bg-[#0B0F19] border-slate-800 ml-4"
                                  : "bg-slate-100 border-slate-200 ml-4"
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="font-bold">
                                {msg.sender_username}{" "}
                                {msg.is_staff_reply && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-500 mr-1">
                                    کارشناس / ادمین
                                  </span>
                                )}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {new Date(msg.created_at).toLocaleString(
                                  "fa-IR",
                                )}
                              </span>
                            </div>
                            <p className="leading-relaxed whitespace-pre-wrap">
                              {msg.message}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    <form onSubmit={handleSendReply} className="space-y-2.5">
                      <textarea
                        rows={3}
                        required
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="متن پاسخ کارشناسی خود را برای دانشجو بنویسید..."
                        className={`w-full p-3.5 rounded-2xl border text-xs sm:text-sm outline-none focus:border-violet-500 resize-none ${
                          isDark
                            ? "bg-[#0B0F19] border-slate-700/80 text-white placeholder:text-slate-500"
                            : "bg-[#F2F4F8] border-slate-300 text-slate-800 focus:bg-white"
                        }`}
                      />
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={autoResolveOnReply}
                            onChange={(e) =>
                              setAutoResolveOnReply(e.target.checked)
                            }
                            className="rounded accent-violet-600"
                          />
                          <span>
                            تغییر خودکار وضعیت تیکت به «پاسخ داده شده»
                          </span>
                        </label>
                        <button
                          type="submit"
                          disabled={replyTicket.isPending}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-violet-600/20 cursor-pointer disabled:opacity-50"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>
                            {replyTicket.isPending
                              ? "در حال ارسال..."
                              : "ارسال پاسخ رسمی"}
                          </span>
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* ۴. تاریخچه اقدامات و لاگ ارجاعات (Audit Log) */}
                  {selectedTicket.audit_logs &&
                    selectedTicket.audit_logs.length > 0 && (
                      <div className="pt-4 border-t border-slate-500/15 space-y-2.5">
                        <h3 className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                          <History className="w-4 h-4" />
                          تاریخچه ارجاعات و اقدامات (Audit Log)
                        </h3>
                        <div className="space-y-1.5">
                          {selectedTicket.audit_logs.map((log) => (
                            <div
                              key={log.id}
                              className="text-[11px] text-slate-400 flex items-center justify-between gap-2 flex-wrap"
                            >
                              <span>
                                • <strong>{log.performed_by_username}</strong>:{" "}
                                {log.action}
                              </span>
                              <span className="opacity-70">
                                {new Date(log.timestamp).toLocaleString(
                                  "fa-IR",
                                )}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: DEPARTMENTS & TOPICS (CATEGORIES MANAGER)             */}
        {/* ============================================================ */}
        {activeTab === "CATEGORIES" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* فرم افزودن واحد جدید */}
            <section
              className={`lg:col-span-4 border rounded-3xl p-6 space-y-4 ${
                isDark
                  ? "bg-[#111726]/95 border-slate-800"
                  : "bg-[#FAFBFD] border-slate-200 shadow-xs"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-violet-500/15 text-violet-500">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-sm">افزودن واحد / سامانه جدید</h2>
                  <p className="text-xs text-slate-400">
                    بلافاصله در فرم ثبت درخواست دانشجویان نمایش داده می‌شود
                  </p>
                </div>
              </div>

              {categoryError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{categoryError}</span>
                </div>
              )}

              <form onSubmit={handleAddDepartment} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    نام واحد یا سامانه
                  </label>
                  <input
                    type="text"
                    required
                    value={newDeptName}
                    onChange={(e) => setNewDeptName(e.target.value)}
                    placeholder="مثال: امور خوابگاه‌ها یا کتابخانه مرکزی"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm outline-none focus:border-violet-500 ${
                      isDark
                        ? "bg-[#0B0F19] border-slate-700 text-white"
                        : "bg-[#F2F4F8] border-slate-300 text-slate-800 focus:bg-white"
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    توضیحات وظایف واحد
                  </label>
                  <textarea
                    rows={3}
                    value={newDeptDesc}
                    onChange={(e) => setNewDeptDesc(e.target.value)}
                    placeholder="شرح کوتاه خدمات این واحد..."
                    className={`w-full p-3.5 rounded-xl border text-xs sm:text-sm outline-none focus:border-violet-500 resize-none ${
                      isDark
                        ? "bg-[#0B0F19] border-slate-700 text-white"
                        : "bg-[#F2F4F8] border-slate-300 text-slate-800 focus:bg-white"
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={createDepartment.isPending}
                  className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
                >
                  {createDepartment.isPending
                    ? "در حال ذخیره..."
                    : "+ ثبت واحد جدید"}
                </button>
              </form>
            </section>

            {/* لیست واحدها و مدیریت موضوعات هر واحد */}
            <section className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              {departments.map((dept) => (
                <div
                  key={dept.id}
                  className={`border rounded-3xl p-5 flex flex-col justify-between space-y-4 ${
                    isDark
                      ? "bg-[#111726]/95 border-slate-800"
                      : "bg-[#FAFBFD] border-slate-200 shadow-xs"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-400">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="font-bold text-sm">{dept.name}</h3>
                          <p className="text-[11px] text-slate-400">
                            {dept.description}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteDept(dept.id)}
                        className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                        title="حذف واحد"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* لیست موضوعات زیرمجموعه */}
                    <div className="mt-4 space-y-2">
                      <span className="text-[11px] font-semibold text-slate-400 block">
                        دسته‌بندی‌ها / موضوعات زیرمجموعه ({dept.topics.length}):
                      </span>
                      {dept.topics.length === 0 ? (
                        <p className="text-[11px] text-slate-500">
                          هنوز موضوعی ثبت نشده است.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {dept.topics.map((topic) => (
                            <span
                              key={topic.id}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs ${
                                isDark
                                  ? "bg-[#0B0F19] border-slate-700 text-slate-200"
                                  : "bg-[#F2F4F8] border-slate-300 text-slate-700"
                              }`}
                            >
                              <Tag className="w-3 h-3 text-cyan-500" />
                              <span>{topic.title}</span>
                              <button
                                type="button"
                                onClick={() => deleteTopic.mutate(topic.id)}
                                className="text-rose-400 hover:text-rose-500 mr-1 cursor-pointer"
                                title="حذف موضوع"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* افزودن موضوع جدید به این واحد */}
                  <div className="flex items-center gap-2 pt-3 border-t border-slate-500/15">
                    <input
                      type="text"
                      value={topicInputs[dept.id] || ""}
                      onChange={(e) =>
                        setTopicInputs((prev) => ({
                          ...prev,
                          [dept.id]: e.target.value,
                        }))
                      }
                      placeholder="نام موضوع جدید..."
                      className={`flex-1 px-3 py-2 rounded-xl border text-xs outline-none focus:border-violet-500 ${
                        isDark
                          ? "bg-[#0B0F19] border-slate-700 text-white"
                          : "bg-[#F2F4F8] border-slate-300 text-slate-800 focus:bg-white"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => handleAddTopic(dept.id)}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
                    >
                      + افزودن
                    </button>
                  </div>
                </div>
              ))}
            </section>
          </div>
        )}
      </main>
    </div>
  );
};
