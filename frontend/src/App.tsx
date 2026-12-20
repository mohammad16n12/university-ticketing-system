import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuthStore } from "./features/auth/useAuthStore";
import { useCurrentUser } from "./features/auth/useCurrentUser";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";

function AppRouter() {
  const logout = useAuthStore((state) => state.logout);
  const { data: currentUser, isPending, isError, refetch } = useCurrentUser(true);
  const [previewStudentView, setPreviewStudentView] = useState(false);

  if (isPending) {
    return (
      <div className="min-h-screen bg-[#090D16] text-slate-300 flex items-center justify-center text-sm">
        در حال بارگذاری کارتابل اختصاصی...
      </div>
    );
  }

  if (isError || !currentUser) {
    return (
      <main dir="rtl" className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p role="alert">دریافت اطلاعات حساب کاربری ممکن نشد.</p>
        <button className="underline" onClick={() => void refetch()}>تلاش دوباره</button>
        <button className="underline" onClick={logout}>خروج از حساب</button>
      </main>
    );
  }

  if (currentUser.is_admin && !previewStudentView) {
    return (
      <AdminDashboardPage
        onSwitchToStudentView={() => setPreviewStudentView(true)}
      />
    );
  }

  return (
    <div className="relative">
      {currentUser.is_admin && (
        <button
          onClick={() => setPreviewStudentView(false)}
          className="fixed bottom-5 left-5 z-50 px-4 py-2.5 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold shadow-xl shadow-violet-600/30 cursor-pointer"
        >
          بازگشت به پنل مدیریت ادمین ←
        </button>
      )}
      <DashboardPage />
    </div>
  );
}

function AuthenticatedSession() {
  // Unmount the cache and admin preview state on sign-out.
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <AppRouter />
    </QueryClientProvider>
  );
}

function App() {
  const signedIn = useAuthStore((state) => Boolean(state.token));
  return signedIn ? <AuthenticatedSession /> : <LoginPage />;
}

export default App;
