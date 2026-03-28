import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../../components/shared/AppLayout";
import Card from "../../components/shared/Card";
import { useAuthStore } from "../../store/authStore";
import { fetchSupervisorProjects } from "../../api/projects";

export default function StudentsProjectsListPage() {
  const { token, user } = useAuthStore();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || !token) return;

    const loadProjects = async () => {
      try {
        const data = await fetchSupervisorProjects(user.role);
        setProjects(data);
      } catch (err) {
        console.error(err.message);
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };

    loadProjects();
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
                variant="interactive"
                padding="lg"
                onClick={() =>
                  navigate(
                    `/track-student-project/${project.studentId._id}/${project._id}`
                  )
                }
                className="group"
              >
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 text-lg bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-bold">
                    {project.studentId.name?.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <h3 className="font-bold text-lg text-gray-800 group-hover:text-indigo-600 transition">
                      {project.studentId.name}
                    </h3>

                    <p className="text-sm text-gray-400">
                      {project.studentId.email}
                    </p>

                    <p className="text-base text-gray-500 mt-2">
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