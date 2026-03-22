export default function Card({ children, className = "", onClick }) {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl shadow p-6 border border-transparent transition
        ${onClick ? "cursor-pointer hover:shadow-md hover:border-primary-200" : ""}
        ${className}`}
    >
      {children}
    </div>
  );
}
