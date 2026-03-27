// components/shared/Section.jsx

export  function Section({
  icon: Icon,
  label,
  children,
  direction = "col", // "col" | "row"
  className = "",
}) {
  const isRow = direction === "row";

  return (
    <div className={isRow ? `flex items-center gap-2 ${className}` : `flex flex-col ${className}`}>
      {/* Header */}
      <div className={ isRow ? "flex items-center gap-1.5 text-xs text-gray-500" : "flex items-center gap-1.5 mb-1"}>
        {Icon && (<Icon className={isRow ? "h-3.5 w-3.5 text-gray-500 flex-shrink-0" : "h-3.5 w-3.5 text-gray-900 flex-shrink-0"} />)}

        {label && (<p className={isRow ? "text-sm font-medium text-gray-500 uppercase tracking-wide" : "text-sm font-medium text-gray-900 uppercase tracking-wide"}>
            {label}
          </p>)}

      </div>

      {/* Content */}
      <div className="text-sm text-gray-500" >
        {children}
      </div>
    </div>
  );
}
export default  Section; 