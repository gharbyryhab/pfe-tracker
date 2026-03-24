import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import AppLayout from "../../components/shared/AppLayout";
import Card from "../../components/shared/Card";
import { FolderOpen, Zap, Calendar, ClipboardList, BarChart2, CheckCircle } from "lucide-react";

const dashboardItems = [
  {
    path: "/projects",
    label: "Projects",
    description: "Manage your projects",
    icon: <FolderOpen className="h-5 w-5 text-primary-600" />,
  },
  {
    path: "/sprints",
    label: "Sprints",
    description: "Access via a project",
    icon: <Zap className="h-5 w-5 text-primary-600" />,
  },
  {
    path: "/meetings",
    label: "Meetings",
    description: "Follow-up meetings",
    icon: <Calendar className="h-5 w-5 text-primary-600" />,
  },
  {
    path: "/tasks",
    label: "Tasks",
    description: "Manage your tasks",
    icon: <ClipboardList className="h-5 w-5 text-primary-600" />,
  },
  {
    path: "/reports",
    label: "Reports",
    description: "Report versions",
    icon: <BarChart2 className="h-5 w-5 text-primary-600" />,
  },
  {
    path: "/validations",
    label: "Validations",
    description: "Supervisor validations",
    icon: <CheckCircle className="h-5 w-5 text-primary-600" />,
  },
];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  return (
    <AppLayout title="PFE Project Management Platform">

      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-1">
          Hello, {user?.name} 👋
        </h2>
        <p className="text-sm text-gray-400">
          Welcome to your dashboard
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {dashboardItems.map((item) => (
          <Card
            key={item.path}
            variant="interactive"
            onClick={() => navigate(item.path)}
          >
            <Card.Header>
              <div>
                <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center mb-3">
                  {item.icon}
                </div>
                <Card.Title>{item.label}</Card.Title>
                <Card.Subtitle>{item.description}</Card.Subtitle>
              </div>
            </Card.Header>
          </Card>
        ))}
      </div>

    </AppLayout>
  );
}