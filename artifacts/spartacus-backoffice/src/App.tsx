import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "./components/Layout";
import AccountsPage from "./pages/AccountsPage";
import ProfilePage from "./pages/ProfilePage";
import SegurancaPage from "./pages/SegurancaPage";

const queryClient = new QueryClient();

type View =
  | { type: "accounts"; subPath: string }
  | { type: "profile"; id: string }
  | { type: "seguranca" };

function App() {
  const [view, setView] = useState<View>({ type: "accounts", subPath: "em-analise" });
  const [currentPath, setCurrentPath] = useState("/contas/em-analise");

  const navigate = (path: string) => {
    setCurrentPath(path);
    if (path === "/contas/seguranca") {
      setView({ type: "seguranca" });
    } else {
      const sub = path.replace("/contas/", "");
      setView({ type: "accounts", subPath: sub });
    }
  };

  const viewProfile = (id: string) => {
    setView({ type: "profile", id });
  };

  const goBack = () => {
    setView({ type: "accounts", subPath: "em-analise" });
    setCurrentPath("/contas/em-analise");
  };

  // Segurança uses overflow-hidden so column navigator fills the screen
  const isSeguranca = view.type === "seguranca";

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Layout
          currentPath={currentPath}
          onNavigate={navigate}
          mainClassName={isSeguranca ? "flex-1 overflow-hidden flex flex-col" : "flex-1 overflow-y-auto scrollbar-thin"}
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
        </Layout>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
