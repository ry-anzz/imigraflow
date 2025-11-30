import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect, Suspense } from "react";
import { initI18n } from "./i18n";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { DashboardLayout } from "./components/DashboardLayout";
import Landing from "./pages/Landing";
import DashboardHome from "./pages/dashboard/DashboardHome";
import Users from "./pages/dashboard/Users";
import Inbox from "./pages/dashboard/Inbox";
import InboxTransferidas from "./pages/dashboard/InboxTransferidas";
import Contatos from "./pages/dashboard/Contatos";
import Billing from "./pages/dashboard/Billing";
import IAConfig from "./pages/dashboard/IAConfig";
import EvolutionConfig from "./pages/dashboard/EvolutionConfig";
import Historico from "./pages/dashboard/Historico";
import Agendamentos from "./pages/dashboard/Agendamentos";
import NotFound from "./pages/NotFound";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import Features from "./pages/Features";
import Pricing from "./pages/Pricing";
import FAQ from "./pages/FAQ";

const queryClient = new QueryClient();

// Initialize i18n before rendering
initI18n();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <Routes>
            <Route path="/" element={<Landing />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <DashboardHome />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/usuarios"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <Users />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            {/* Fase 2 - Core do Produto */}
            <Route path="/dashboard/inbox" element={<ProtectedRoute><DashboardLayout><Inbox /></DashboardLayout></ProtectedRoute>} />
            <Route path="/dashboard/inbox-transferidas" element={<ProtectedRoute><DashboardLayout><InboxTransferidas /></DashboardLayout></ProtectedRoute>} />
            <Route path="/dashboard/contatos" element={<ProtectedRoute><DashboardLayout><Contatos /></DashboardLayout></ProtectedRoute>} />
            <Route path="/dashboard/ia-config" element={<ProtectedRoute><DashboardLayout><IAConfig /></DashboardLayout></ProtectedRoute>} />
            <Route path="/dashboard/whatsapp" element={<ProtectedRoute><DashboardLayout><EvolutionConfig /></DashboardLayout></ProtectedRoute>} />
            <Route path="/dashboard/agendamentos" element={<ProtectedRoute><DashboardLayout><Agendamentos /></DashboardLayout></ProtectedRoute>} />
            <Route path="/dashboard/historico" element={<ProtectedRoute><DashboardLayout><Historico /></DashboardLayout></ProtectedRoute>} />
            <Route path="/dashboard/billing" element={<ProtectedRoute><DashboardLayout><Billing /></DashboardLayout></ProtectedRoute>} />
            <Route path="/privacidade" element={<PrivacyPolicy />} />
            <Route path="/termos" element={<TermsOfService />} />
            <Route path="/funcionalidades" element={<Features />} />
            <Route path="/precos" element={<Pricing />} />
            <Route path="/faq" element={<FAQ />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
