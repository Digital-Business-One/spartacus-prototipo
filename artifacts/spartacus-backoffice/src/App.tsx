import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "./components/Layout";
import AccountsPage from "./pages/AccountsPage";
import ProfilePage from "./pages/ProfilePage";
import SegurancaPage from "./pages/SegurancaPage";
import FrequenciaPage from "./pages/FrequenciaPage";
import ConfiguracoesPage from "./pages/ConfiguracoesPage";

const queryClient = new QueryClient();

type View =
  | { type: "accounts"; subPath: string }
  | { type: "profile"; id: string }
  | { type: "seguranca" }
  | { type: "dashboards-frequencia" }
  | { type: "dashboards-tarefas" }
  | { type: "configuracoes" };

function App() {
  const [view, setView] = useState<View>({ type: "accounts", subPath: "onboarding" });
  const [currentPath, setCurrentPath] = useState("/contas/onboarding");

  const navigate = (path: string) => {
    setCurrentPath(path);
    if (path === "/configuracoes") {
      setView({ type: "configuracoes" });
    } else if (path === "/contas/seguranca") {
      setView({ type: "seguranca" });
    } else if (path === "/dashboards/frequencia") {
      setView({ type: "dashboards-frequencia" });
    } else if (path === "/dashboards/tarefas") {
      setView({ type: "dashboards-tarefas" });
    } else if (path.startsWith("/contas/")) {
      const sub = path.replace("/contas/", "");
      setView({ type: "accounts", subPath: sub });
    }
  };

  const viewProfile = (id: string) => {
    setView({ type: "profile", id });
  };

  const goBack = () => {
    setView({ type: "accounts", subPath: "onboarding" });
    setCurrentPath("/contas/onboarding");
  };

  const isSeguranca = view.type === "seguranca";
  const isFullHeight = isSeguranca || view.type === "dashboards-frequencia";

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Layout
          currentPath={currentPath}
          onNavigate={navigate}
          mainClassName={isFullHeight
            ? "flex-1 overflow-hidden flex flex-col"
            : "flex-1 overflow-y-auto scrollbar-thin"}
        >
          {view.type === "accounts" && (
            <AccountsPage
              onViewProfile={viewProfile}
              subPath={view.subPath}
            />
          )}
          {view.type === "profile" && (
            <ProfilePage
              profileId={view.id}
              onBack={goBack}
              onNavigate={viewProfile}
            />
          )}
          {view.type === "seguranca" && (
            <SegurancaPage />
          )}
          {view.type === "dashboards-frequencia" && (
            <FrequenciaPage />
          )}
          {view.type === "dashboards-tarefas" && (
            <div className="p-8">
              <h1 className="text-2xl font-bold tracking-wide text-foreground"
                style={{ fontFamily: "Montserrat, sans-serif" }}>TAREFAS</h1>
              <p className="text-sm text-muted-foreground mt-1">Em breve</p>
            </div>
          )}
          {view.type === "configuracoes" && <ConfiguracoesPage />}
        </Layout>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
