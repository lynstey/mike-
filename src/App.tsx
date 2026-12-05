import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MakaoStoreProvider } from "@/src/lib/store";
import { Toaster } from "@/src/components/ui/sonner";
import { AppShell } from "@/src/components/AppShell";
import { HomePage } from "@/src/pages/HomePage";
import { StaysPage } from "@/src/pages/StaysPage";
import { StayDetailPage } from "@/src/pages/StayDetailPage";
import { CheckoutPage } from "@/src/pages/CheckoutPage";
import { HostOnboardingPage } from "@/src/pages/HostOnboardingPage";
import { AccountPage } from "@/src/pages/AccountPage";
import { LoginPage } from "@/src/pages/LoginPage";

export default function App() {
  return (
    <MakaoStoreProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/stays" element={<StaysPage />} />
            <Route path="/stays/:slug" element={<StayDetailPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/host" element={<HostOnboardingPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
        <Toaster position="bottom-right" />
      </BrowserRouter>
    </MakaoStoreProvider>
  );
}
