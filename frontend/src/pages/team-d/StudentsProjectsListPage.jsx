import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../../components/shared/AppLayout";
import Card from "../../components/shared/Card";
import { BASE_SERVER_URL } from "../../constants";
import { useAuthStore } from "../../store/authStore";

export default function StudentsProjectsListPage() {
  const { token, user } = useAuthStore();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || !token) return;

    const fetchProjects = async () => {
      try {
        let apiRoute = "";

        if (user.role === "academic_supervisor") {
          apiRoute = "academic/projects";
        } else if (user.role === "company_supervisor") {
          apiRoute = "company/projects";
        } else {
          console.error("User role not allowed to access projects");
          setProjects([]);
          return;
        }

        const response = await fetch(
          `${BASE_SERVER_URL}/api/projects/supervisor/${apiRoute}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.ok) {
          const data = await response.json();
          setProjects(data.models || []);
        } else {
          console.error("API Error:", response.statusText);
        }
      } catch (err) {
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [user, token]);

  return (
    <AppLayout title="Students' Projects">
      <div className="font-['Montserrat']">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-gray-800">
            My Students and Their Projects
          </h1>
          <p className="text-gray-500">
            Click on a project to manage its validations.
          </p>
        </header>

        {loading ? (
          <div className="flex justify-center py-10">
            <div className="animate-spin h-8 w-8 border-b-2 border-indigo-600 rounded-full"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Card
                key={project._id}
                onClick={() =>
                  navigate(
                    `/track-student-project/${project.studentId._id}/${project._id}`
                  )
                }
                className="group"
              >
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-bold">
                    {project.studentId.name?.charAt(0).toUpperCase()}
                  </div>

                  {/* Info */}
                  <div>
                    <h3 className="font-bold text-gray-800 group-hover:text-indigo-600 transition">
                      {project.studentId.name}
                    </h3>

                    <p className="text-xs text-gray-400">
                      {project.studentId.email}
                    </p>

                    <p className="text-sm text-gray-500 mt-1">
                      Project: {project.title}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}