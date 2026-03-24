import React from 'react'
import { cn } from '@/lib/utils'

/**
 * Spinner component for loading state
 */
const Spinner = ({ className }) => (
  <svg
    className={cn('animate-spin h-4 w-4', className)}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
)

/**
 * Button component for PFE Tracker
 * 
 * @param {Object} props - Component props
 * @param {'primary' | 'secondary' | 'ghost' | 'danger' | 'success'} [props.variant='primary'] - Button variant
 * @param {'sm' | 'md' | 'lg'} [props.size='md'] - Button size
 * @param {boolean} [props.loading=false] - Loading state
 * @param {boolean} [props.disabled=false] - Disabled state
 * @param {React.ReactNode} [props.iconLeft] - Icon to display on the left
 * @param {React.ReactNode} [props.iconRight] - Icon to display on the right
 * @param {boolean} [props.fullWidth=false] - Full width button
 * @param {Function} [props.onClick] - Click handler
 * @param {'button' | 'submit' | 'reset'} [props.type='button'] - Button type
 * @param {React.ReactNode} props.children - Button content
 * @param {string} [props.className] - Additional class names
 */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  iconLeft,
  iconRight,
  fullWidth = false,
  onClick,
  type = 'button',
  children,
  className,
  ...props
}) {
  // Variant styles
  const variantStyles = {
    primary: cn(
      'bg-primary-600 text-white font-semibold',
      'hover:bg-primary-700',
      'focus:ring-2 focus:ring-primary-300 focus:ring-offset-2',
      'active:scale-[0.98]'
    ),
    secondary: cn(
      'bg-white text-gray-700 font-medium border border-gray-200',
      'hover:bg-gray-50 hover:border-gray-300',
      'focus:ring-2 focus:ring-primary-200 focus:ring-offset-2'
    ),
    ghost: cn(
      'bg-transparent text-gray-500 font-medium',
      'hover:bg-gray-100 hover:text-gray-900',
      'focus:ring-2 focus:ring-gray-200'
    ),
    danger: cn(
      'bg-white text-red-600 font-semibold border border-red-200',
      'hover:bg-red-50 hover:border-red-300',
      'focus:ring-2 focus:ring-red-200'
    ),
    success: cn(
      'bg-white text-green-700 font-medium border border-green-200',
      'hover:bg-green-50 hover:border-green-300',
      'focus:ring-2 focus:ring-green-200'
    ),
  }

  // Size styles (min-height + padding so labels can wrap on narrow screens)
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs min-h-9 sm:min-h-8 rounded-lg',
    md: 'px-4 py-2 text-sm min-h-10 sm:min-h-9 rounded-lg',
    lg: 'px-4 py-2.5 text-sm min-h-11 sm:min-h-10 sm:px-5 rounded-xl',
  }

  const isDisabled = disabled || loading

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      style={{ fontFamily: 'Montserrat' }}
      className={cn(
        // Base styles
        'inline-flex max-w-full min-w-0 items-center justify-center gap-2',
        'font-[Montserrat] tracking-wide whitespace-normal text-center',
        'transition-all duration-150 ease-in-out',
        'outline-none',
        // Variant styles
        variantStyles[variant],
        // Size styles
        sizeStyles[size],
        // Full width
        fullWidth && 'w-full',
        // Loading state
        loading && 'cursor-not-allowed',
        // Disabled state
        disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
        // Custom className
        className
      )}
      {...props}
    >
      {loading && (
        <Spinner className="shrink-0 opacity-100" />
      )}
      {!loading && iconLeft && (
        <span className="flex h-4 w-4 shrink-0 items-center justify-center">{iconLeft}</span>
      )}
      <span className={cn('min-w-0 break-words', loading && 'opacity-60')}>{children}</span>
      {!loading && iconRight && (
        <span className="flex h-4 w-4 shrink-0 items-center justify-center">{iconRight}</span>
      )}
    </button>
  )
}

export default Button
