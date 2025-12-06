import mongoose from "mongoose";
import Sprint from "../models/sprintModel.js";  // Assurez-vous que ce modèle existe
import Task from "../models/taskModel.js";    // Assurez-vous que ce modèle existe

// Fonction pour générer le rapport HTML pour un sprint spécifique
export const generateSprintReport = async (req, res, next) => {
  try {
    const sprintId = req.params.sprintId;
    
    // Récupérer le sprint depuis la base de données
    const sprint = await Sprint.findById(sprintId).populate('tasks');
    if (!sprint) {
      return res.status(404).json({ message: "Sprint non trouvé" });
    }

    // Générer le rapport HTML 
    let htmlContent = `
      <html>
        <head>
          <title>Rapport de Sprint - ${sprint.name}</title>
        </head>
        <body>
          <h1>Rapport de Sprint: ${sprint.name}</h1>
          <h2>Progression des tâches</h2>
          <table border="1">
            <tr>
              <th>Tâche</th>
              <th>Statut</th>
              <th>Responsable</th>
            </tr>
            ${sprint.tasks.map(task => `
              <tr>
                <td>${task.name}</td>
                <td>${task.status}</td>
                <td>${task.assignee}</td>
              </tr>
            `).join('')}
          </table>
        </body>
      </html>
    `;

    // Envoyer le rapport HTML en réponse
    res.send(htmlContent);
  } catch (err) {
    console.error(err);
    next(err);  
  }
};

// Fonction pour générer le rapport HTML global du projet
export const generateProjectReport = async (req, res, next) => {
  try {
    const projectId = req.params.projectId;
    
    // Récupérer tous les sprints du projet
    const sprints = await Sprint.find({ project: projectId }).populate('tasks');
    if (sprints.length === 0) {
      return res.status(404).json({ message: "Aucun sprint trouvé pour ce projet" });
    }

    // Générer le rapport HTML global du projet
    let htmlContent = `
      <html>
        <head>
          <title>Rapport Global du Projet</title>
        </head>
        <body>
          <h1>Rapport Global du Projet</h1>
          <h2>Sprints :</h2>
          <ul>
            ${sprints.map(sprint => `
              <li>
                <h3>${sprint.name}</h3>
                <table border="1">
                  <tr>
                    <th>Tâche</th>
                    <th>Statut</th>
                    <th>Responsable</th>
                  </tr>
                  ${sprint.tasks.map(task => `
                    <tr>
                      <td>${task.name}</td>
                      <td>${task.status}</td>
                      <td>${task.assignee}</td>
                    </tr>
                  `).join('')}
                </table>
              </li>
            `).join('')}
          </ul>
        </body>
      </html>
    `;

    // Envoyer le rapport HTML en réponse
    res.send(htmlContent);
  } catch (err) {
    console.error(err);
    next(err); 
  }
};
