export const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });

export const getSprintStatus = (startDate, endDate) => {
  const now = new Date();
  if (now < new Date(startDate)) return { label: "À venir", color: "bg-yellow-100 text-yellow-700", dot: "bg-yellow-400" };
  if (now > new Date(endDate)) return { label: "Completed", color: "bg-gray-100 text-gray-600", dot: "bg-gray-400" };
  return { label: "Active", color: "bg-green-100 text-green-700", dot: "bg-green-400" };
};

export function getSprintProgress(startDate, endDate, progress = null) {
  // Progress basé sur les tâches vient du backend
  if (progress !== null && progress !== undefined) return progress;

  // Fallback temporel si pas de données tâches
  const start = new Date(startDate);
  const end   = new Date(endDate);
  const today = new Date();

  if (today < start) return 0;
  if (today > end)   return 100;

  const total   = end - start;
  const elapsed = today - start;
  return Math.round((elapsed / total) * 100);
}