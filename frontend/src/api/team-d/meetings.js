// api/team-d/meetings.js

import { BASE_URL } from "../../constants";

// ─── helper interne ────────────────────────────────────────────────
// Évite de répéter les headers dans chaque fonction.
// token → produit l'objet headers complet
const headers = (token) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
});

// Extrait le message d'erreur depuis la réponse du backend.
// Le backend peut retourner { message } ou { error: { message } }
const extractError = (data) => {
  if (data?.error?.message) return data.error.message;
  if (data?.message)        return data.message;
  return "An unexpected error occurred";
};

// ──────────────────────────────────────────────────────────────────

export const meetingApi = {

  // ── STUDENT ───────────────────────────────────────────────────────

  // GET /api/meetings/my-meetings
  // Retourne les meetings du student connecté
  // → data.model est un tableau trié par date décroissante
  getMyMeetings: async (token) => {
    const res = await fetch(`${BASE_URL}/meetings/my-meetings`, {
      headers: headers(token),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(extractError(data));
    return data.model; // tableau de meetings
  },

  // POST /api/meetings
  // Crée un nouveau meeting
  // body : { date, subject, agenda, sprintId?, userStoryId?, taskId?, reportVersionId? }
  create: async (body, token) => {
    const res = await fetch(`${BASE_URL}/meetings`, {
      method: "POST",
      headers: headers(token),
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(extractError(data));
    return data.model; // le meeting créé
  },

  // PUT /api/meetings/:meetingId
  // Modifie un meeting existant (student créateur seulement)
  // body : mêmes champs que create, tous optionnels (min 1)
  update: async (id, body, token) => {
    const res = await fetch(`${BASE_URL}/meetings/${id}`, {
      method: "PUT",
      headers: headers(token),
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(extractError(data));
    return data.model; // le meeting mis à jour
  },

  // PATCH /api/meetings/:meetingId/complete
  // Ajoute le compte-rendu après la réunion
  // body : { meetingSummary } — min 10 caractères
  complete: async (id, body, token) => {
    const res = await fetch(`${BASE_URL}/meetings/${id}/complete`, {
      method: "PATCH",
      headers: headers(token),
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(extractError(data));
    return data.model;
  },

  // DELETE /api/meetings/:meetingId
  // Supprime un meeting (student créateur seulement)
  // Le backend retourne juste { message } sans model
  remove: async (id, token) => {
    const res = await fetch(`${BASE_URL}/meetings/${id}`, {
      method: "DELETE",
      headers: headers(token),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(extractError(data));
    // pas de retour — on gère côté hook
  },

  // ── SHARED (student + academic supervisor) ────────────────────────

  // GET /api/meetings/:meetingId
  // Récupère un seul meeting par son ID (détail complet)
  getById: async (id, token) => {
    const res = await fetch(`${BASE_URL}/meetings/${id}`, {
      headers: headers(token),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(extractError(data));
    return data.model;
  },

  // GET /api/meetings/project/:projectId
  // Récupère tous les meetings d'un projet
  // Réservé à l'academic supervisor du projet
  getByProject: async (projectId, token) => {
    const res = await fetch(`${BASE_URL}/meetings/project/${projectId}`, {
      headers: headers(token),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(extractError(data));
    return data.model; // tableau de meetings
  },
  // GET /api/meetings/my-sprints
  // Retourne les sprints du projet du student avec leurs userStories et tasks
  getMySprints: async (token) => {
    const res = await fetch(`${BASE_URL}/meetings/my-sprints`, {
      headers: headers(token),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(extractError(data));
    return data; // { projectId, projectTitle, sprints: [...] }
  },

  // GET /api/meetings/my-reportVersions
  // Retourne les versions de rapport du projet du student
  getMyReportVersions: async (token) => {
    const res = await fetch(`${BASE_URL}/meetings/my-reportVersions`, {
      headers: headers(token),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(extractError(data));
    return data.data.reports; // tableau de report versions
  },
};