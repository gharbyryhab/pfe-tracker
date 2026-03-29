export default function TaskProgressBar({ progressPercentage }) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
        <span>Task progress</span>
        <span>{progressPercentage}% completed</span>
      </div>
      <div className="w-full h-3 rounded-full bg-gray-200 overflow-hidden">
        <div
          className="h-full bg-primary-600 rounded-full transition-all duration-300"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>
    </div>
  );
}
