import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import { useSidebarStore } from "../../store/sidebarStore";

export default function AppLayout({ title, children }) {
  const { isOpen } = useSidebarStore();

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div
        className="flex-1 flex flex-col min-w-0 transition-all duration-300"
        style={{ marginLeft: isOpen ? "224px" : "64px" }}
      >
        <TopBar title={title} />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}