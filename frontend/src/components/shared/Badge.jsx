import { cn } from '@/lib/utils'

/**
 * Badge component for PFE Tracker
 * Displays status indicators, role labels, and filter tags
 *
 * @param {Object} props
 * @param {'todo'|'inprogress'|'standby'|'done'|'validated'|'invalidated'|'planned'|'completed'|'validated_meeting'|'student'|'company'|'university'|'active'|'pending'|'latest'|'version'} [props.variant='todo'] - Badge variant
 * @param {string} [props.label] - Custom label text (overrides default variant label)
 * @param {'sm'|'md'|'lg'} [props.size='sm'] - Badge size
 * @param {boolean} [props.dot] - Show dot indicator (default: true for status variants)
 * @param {React.ReactNode} [props.icon] - Custom icon before label
 * @param {Function} [props.onRemove] - Callback when X button is clicked (shows X button if provided)
 * @param {string} [props.className] - Additional CSS classes
 */

const variantStyles = {
  // Task status
  todo: {
    badge: 'bg-primary-50 text-primary-800',
    dot: 'bg-primary-500',
    defaultLabel: 'To Do',
    showDot: true,
  },
  inprogress: {
    badge: 'bg-blue-50 text-blue-800',
    dot: 'bg-blue-500',
    defaultLabel: 'In Progress',
    showDot: true,
  },
  standby: {
    badge: 'bg-amber-50 text-amber-800',
    dot: 'bg-amber-500',
    defaultLabel: 'Standby',
    showDot: true,
  },
  done: {
    badge: 'bg-green-50 text-green-800',
    dot: 'bg-green-500',
    defaultLabel: 'Done',
    showDot: true,
  },

  // Validation
  validated: {
    badge: 'bg-green-50 text-green-700',
    dot: 'bg-green-500',
    defaultLabel: 'Validated',
    showDot: true,
  },
  invalidated: {
    badge: 'bg-red-50 text-red-700',
    dot: 'bg-red-500',
    defaultLabel: 'Invalidated',
    showDot: true,
  },

  // Meeting status
  planned: {
    badge: 'bg-amber-50 text-amber-800',
    dot: 'bg-amber-400',
    defaultLabel: 'Planned',
    showDot: true,
  },
  completed: {
    badge: 'bg-blue-50 text-blue-800',
    dot: 'bg-blue-400',
    defaultLabel: 'Completed',
    showDot: true,
  },
  validated_meeting: {
    badge: 'bg-green-50 text-green-700',
    dot: 'bg-green-400',
    defaultLabel: 'Validated',
    showDot: true,
  },

  // Meeting status — nouveaux variants spécifiques
  meeting_planned: {
    badge: 'bg-amber-50 text-amber-700',
    dot: 'bg-amber-400',
    defaultLabel: 'Planned',
    showDot: true,
  },
  meeting_validated: {
    badge: 'bg-green-50 text-green-700',
    dot: 'bg-green-400',
    defaultLabel: 'Validated',
    showDot: true,
  },
  meeting_done: {
    badge: 'bg-blue-50 text-blue-700',
    dot: 'bg-blue-400',
    defaultLabel: 'Done',
    showDot: true,
  },
  meeting_missed: {
    badge: 'bg-red-50 text-red-700',
    dot: 'bg-red-400',
    defaultLabel: 'Missed',
    showDot: true,
  },

  // Roles
  student: {
    badge: 'bg-primary-50 text-primary-800',
    dot: 'bg-primary-500',
    defaultLabel: 'Student',
    showDot: false,
  },
  company: {
    badge: 'bg-cyan-50 text-cyan-800',
    dot: 'bg-cyan-500',
    defaultLabel: 'Co. Supervisor',
    showDot: false,
  },
  university: {
    badge: 'bg-violet-50 text-violet-800',
    dot: 'bg-violet-500',
    defaultLabel: 'Univ. Supervisor',
    showDot: false,
  },

  // Sprint status
  active: {
    badge: 'bg-blue-50 text-blue-800',
    dot: 'bg-blue-500',
    defaultLabel: 'Active',
    showDot: true,
  },
  pending: {
    badge: 'bg-gray-100 text-gray-600',
    dot: 'bg-gray-400',
    defaultLabel: 'Pending',
    showDot: true,
  },

  // Reports
  latest: {
    badge: 'bg-primary-50 text-primary-700',
    dot: 'bg-primary-500',
    defaultLabel: 'Latest',
    showDot: false,
  },
  version: {
    badge: 'bg-gray-100 text-gray-600',
    dot: 'bg-gray-400',
    defaultLabel: 'v1.0',
    showDot: false,
  },
}

const sizeStyles = {
  sm: 'text-xs px-2 py-0.5 rounded-md',
  md: 'text-xs px-2.5 py-1 rounded-lg',
  lg: 'text-sm px-3 py-1 rounded-lg',
}

export function Badge({
  variant = 'todo',
  label,
  size = 'sm',
  dot,
  icon,
  onRemove,
  className,
}) {
  const variantConfig = variantStyles[variant] || variantStyles.todo
  const displayLabel = label || variantConfig.defaultLabel
  const showDot = dot !== undefined ? dot : variantConfig.showDot

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-medium tracking-wide font-[Montserrat]',
        'transition-colors duration-150 ease-in-out',
        variantConfig.badge,
        sizeStyles[size],
        className
      )}
    >
      {/* Dot indicator */}
      {showDot && !icon && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full flex-shrink-0',
            variantConfig.dot
          )}
        />
      )}

      {/* Custom icon */}
      {icon && (
        <span className="w-4 h-4 flex-shrink-0 flex items-center justify-center">
          {icon}
        </span>
      )}

      {/* Label */}
      <span>{displayLabel}</span>

      {/* Remove button */}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className={cn(
            'ml-0.5 p-0.5 rounded-full flex-shrink-0',
            'hover:bg-black/10 transition-colors duration-150 ease-in-out',
            'focus:outline-none focus:ring-1 focus:ring-current'
          )}
          aria-label={`Remove ${displayLabel}`}
        >
          <svg
            className="w-3 h-3"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )}
    </span>
  )
}

export default Badge
