import { cn } from '@/lib/utils'

/**
 * Card component for PFE Tracker
 * Flexible container with multiple variants and sub-components
 *
 * @param {Object} props
 * @param {'default' | 'interactive' | 'flat' | 'outlined'} [props.variant='default'] - Card variant
 * @param {Function} [props.onClick] - Click handler (only for interactive variant)
 * @param {'none' | 'sm' | 'md' | 'lg'} [props.padding='md'] - Card padding
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.ReactNode} props.children - Card content
 */

const variantStyles = {
  default: cn(
    'bg-white border border-gray-200 rounded-xl'
  ),
  interactive: cn(
    'bg-white border border-gray-200 rounded-xl',
    'hover:border-primary-300 hover:shadow-sm',
    'cursor-pointer',
    'transition-all duration-150 ease-in-out'
  ),
  flat: cn(
    'bg-gray-50 rounded-xl'
  ),
  outlined: cn(
    'bg-white border-2 border-primary-200 rounded-xl'
  ),
}

const paddingStyles = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
}

function Card({
  variant = 'default',
  onClick,
  padding = 'none',
  className,
  children,
  ...props
}) {
  const isInteractive = variant === 'interactive' && onClick

  return (
    <div
      onClick={isInteractive ? onClick : undefined}
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onKeyDown={isInteractive ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick()
        }
      } : undefined}
      className={cn(
        'relative',
        variantStyles[variant],
        paddingStyles[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

/**
 * Card Header - Top section with title and optional actions
 *
 * @param {Object} props
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.ReactNode} props.children - Header content
 */
function CardHeader({ className, children, ...props }) {
  return (
    <div
      className={cn(
        'flex items-start justify-between gap-3 px-4 pt-4 pb-2',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

/**
 * Card Title - h3 element for card titles
 *
 * @param {Object} props
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.ReactNode} props.children - Title content
 */
function CardTitle({ className, children, ...props }) {
  return (
    <h3
      className={cn(
        'font-semibold text-gray-900 text-sm',
        className
      )}
      {...props}
    >
      {children}
    </h3>
  )
}

/**
 * Card Subtitle - Secondary text below title
 *
 * @param {Object} props
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.ReactNode} props.children - Subtitle content
 */
function CardSubtitle({ className, children, ...props }) {
  return (
    <p
      className={cn(
        'text-xs text-gray-500 mt-0.5',
        className
      )}
      {...props}
    >
      {children}
    </p>
  )
}

/**
 * Card Body - Main content area
 *
 * @param {Object} props
 * @param {'none' | 'sm' | 'md' | 'lg'} [props.padding='md'] - Body padding
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.ReactNode} props.children - Body content
 */
const bodyPaddingStyles = {
  none: 'p-0',
  sm: 'px-3 pb-3',
  md: 'px-4 pb-4',
  lg: 'px-6 pb-6',
}

function CardBody({ padding = 'md', className, children, ...props }) {
  return (
    <div
      className={cn(
        bodyPaddingStyles[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

/**
 * Card Footer - Bottom section with actions or metadata
 *
 * @param {Object} props
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.ReactNode} props.children - Footer content
 */
function CardFooter({ className, children, ...props }) {
  return (
    <div
      className={cn(
        'border-t border-gray-100 bg-gray-50 px-4 py-3 rounded-b-xl',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

/**
 * Card Badge - Absolute positioned badge slot (top-right corner)
 *
 * @param {Object} props
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.ReactNode} props.children - Badge content
 */
function CardBadge({ className, children, ...props }) {
  return (
    <div
      className={cn(
        'absolute top-3 right-3',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

// Attach sub-components to Card
Card.Header = CardHeader
Card.Title = CardTitle
Card.Subtitle = CardSubtitle
Card.Body = CardBody
Card.Footer = CardFooter
Card.Badge = CardBadge

export {
  Card,
  CardHeader,
  CardTitle,
  CardSubtitle,
  CardBody,
  CardFooter,
  CardBadge,
}

export default Card
