import { Sprint } from "../models/Sprint.js";
import { UserStory } from "../models/UserStory.js";
import Task from "../models/Task.js";
import { Project } from "../models/Project.js"; 

// Rapport HTML par Sprint

export const generateSprintReport = async (req, res, next) => {
  try {
    const { sprintId } = req.params;

    const sprint = await Sprint.findById(sprintId);
    if (!sprint) return res.status(404).send("Sprint introuvable");

    const userStories = await UserStory.find({ sprintId: sprint._id });

    const tasks = await Task.find({ userStory: { $in: userStories.map(us => us._id) } })
                            .populate("assignedTo", "name email");

    let html = `
      <html>
        <head><title>Rapport de Sprint - ${sprint.name}</title></head>
        <body>
          <h1>Rapport du Sprint : ${sprint.name}</h1>
          <h2>Progression des tâches</h2>
          <table border="1">
            <tr>
              <th>Tâche</th>
              <th>Statut</th>
              <th>Responsable</th>
            </tr>
            ${tasks.map(t => `
              <tr>
                <td>${t.title}</td>
                <td>${t.status}</td>
                <td>${t.assignedTo?.name || "Non assigné"}</td>
              </tr>
            `).join('')}
          </table>
        </body>
      </html>
    `;

    res.send(html);

  } catch (err) {
    next(err);
  }
};

// Rapport HTML global du Projet
export const generateProjectReport = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).send("Projet introuvable");

    const sprints = await Sprint.find({ projectId });

    let htmlContent = `
      <html>
        <head><title>Rapport global du projet - ${project.title}</title></head>
        <body>
          <h1>Rapport global du projet : ${project.title}</h1>
    `;

    for (const sprint of sprints) {
      htmlContent += `<h2>${sprint.name}</h2>`;

      const userStories = await UserStory.find({ sprintId: sprint._id });

      for (const us of userStories) {
        const tasks = await Task.find({ userStory: us._id })
                                .populate("assignedTo", "name email");

        htmlContent += `
          <h3>User Story: ${us.title}</h3>
          <p>${us.description || ""}</p>
          <table border="1">
            <tr>
              <th>Tâche</th>
              <th>Statut</th>
              <th>Responsable</th>
            </tr>
            ${tasks.map(t => `
              <tr>
                <td>${t.title}</td>
                <td>${t.status}</td>
                <td>${t.assignedTo?.name || "Non assigné"}</td>
              </tr>
            `).join('')}
          </table>
        `;
      }
    }

    htmlContent += `</body></html>`;

    res.send(htmlContent);

  } catch (err) {
    next(err);
  }
};