import Sidebar from "./Sidebar";
import { ChevronDown } from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
  currentPath: string;
  onNavigate: (path: string) => void;
  mainClassName?: string;
}

export default function Layout({ children, currentPath, onNavigate, mainClassName }: LayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar currentPath={currentPath} onNavigate={onNavigate} />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="flex items-center justify-end px-6 py-3 border-b border-border bg-background/80 backdrop-blur-sm shrink-0">
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border hover:bg-card transition-colors">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: '#C6A34E', color: '#0B0D12' }}>AS</div>
            <span className="text-sm text-foreground font-medium">Spartacus Artes Marciais</span>
            <ChevronDown size={14} className="text-muted-foreground" />
          </button>
        </header>
        {/* Main content */}
        <main className={mainClassName ?? "flex-1 overflow-y-auto scrollbar-thin"}>
          {children}
        </main>
      </div>
    </div>
  );
}
