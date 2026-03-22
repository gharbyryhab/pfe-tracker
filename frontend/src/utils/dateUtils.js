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

export const getSprintProgress = (startDate, endDate) => {
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (now <= start) return 0;
  if (now >= end) return 100;
  return Math.round(((now - start) / (end - start)) * 100);
};