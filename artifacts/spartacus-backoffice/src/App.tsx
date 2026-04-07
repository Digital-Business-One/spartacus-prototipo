import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "./components/Layout";
import AccountsPage from "./pages/AccountsPage";
import ProfilePage from "./pages/ProfilePage";

const queryClient = new QueryClient();

type View =
  | { type: "accounts"; subPath: string }
  | { type: "profile"; id: string };

function App() {
  const [view, setView] = useState<View>({ type: "accounts", subPath: "em-analise" });
  const [currentPath, setCurrentPath] = useState("/contas/em-analise");

  const navigate = (path: string) => {
    setCurrentPath(path);
    const sub = path.replace("/contas/", "");
    setView({ type: "accounts", subPath: sub });
  };

  const viewProfile = (id: string) => {
    setView({ type: "profile", id });
  };

  const goBack = () => {
    setView({ type: "accounts", subPath: "em-analise" });
    setCurrentPath("/contas/em-analise");
  };

  const handleNavigate = (id: string) => {
    setView({ type: "profile", id });
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Layout currentPath={currentPath} onNavigate={navigate}>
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
              onNavigate={handleNavigate}
            />
          )}
        </Layout>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
