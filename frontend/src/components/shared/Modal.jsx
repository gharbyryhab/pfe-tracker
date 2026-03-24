import React, { useState, useEffect, useRef, useCallback } from 'react'
import ReactDOM from 'react-dom'
import { cn } from '@/lib/utils'

/**
 * Modal component for PFE Tracker
 * Uses React Portal to render outside the DOM tree
 *
 * @param {Object} props
 * @param {boolean} props.isOpen - Controls modal visibility
 * @param {Function} props.onClose - Called when modal should close
 * @param {'sm'|'md'|'lg'|'xl'|'full'} [props.size='md'] - Modal size
 * @param {boolean} [props.closeOnOverlay=true] - Close when clicking backdrop
 * @param {boolean} [props.closeOnEsc=true] - Close on Escape key press
 * @param {boolean} [props.showClose=true] - Show X button in header
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.ReactNode} props.children - Modal content
 */

const sizeStyles = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-2xl',
}

// Close icon component
const CloseIcon = () => (
  <svg
    className="w-5 h-5"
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
)

/**
 * Modal Header sub-component
 * @param {Object} props
 * @param {string} props.title - Header title
 * @param {string} [props.subtitle] - Header subtitle
 * @param {boolean} [props.showClose=true] - Show close button
 * @param {Function} [props.onClose] - Close handler
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.ReactNode} [props.children] - Custom header content
 */
function ModalHeader({
  title,
  subtitle,
  showClose = true,
  onClose,
  className,
  children,
}) {
  return (
    <div
      className={cn(
        'flex items-start justify-between px-6 pt-6 pb-4',
        className
      )}
    >
      <div className="flex-1 min-w-0">
        {title && (
          <h2 className="text-base font-semibold text-gray-900">
            {title}
          </h2>
        )}
        {subtitle && (
          <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
        )}
        {children}
      </div>
      {showClose && onClose && (
        <button
          type="button"
          onClick={onClose}
          className={cn(
            'ml-4 w-8 h-8 flex items-center justify-center rounded-lg text-gray-400',
            'hover:bg-gray-100 hover:text-gray-600',
            'transition-colors duration-150',
            'focus:outline-none focus:ring-2 focus:ring-gray-200'
          )}
          aria-label="Close modal"
        >
          <CloseIcon />
        </button>
      )}
    </div>
  )
}

/**
 * Modal Body sub-component
 * @param {Object} props
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.ReactNode} props.children - Body content
 */
function ModalBody({ className, children }) {
  return (
    <div className={cn('px-6 py-2 overflow-y-auto', className)}>
      {children}
    </div>
  )
}

/**
 * Modal Footer sub-component
 * @param {Object} props
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.ReactNode} props.children - Footer content (usually buttons)
 */
function ModalFooter({ className, children }) {
  return (
    <div
      className={cn(
        'flex items-center justify-end gap-3 px-6 py-4',
        'border-t border-gray-100 bg-gray-50 rounded-b-2xl',
        className
      )}
    >
      {children}
    </div>
  )
}

/**
 * Main Modal component
 */
export function Modal({
  isOpen,
  onClose,
  size = 'md',
  closeOnOverlay = true,
  closeOnEsc = true,
  showClose = true,
  className,
  children,
}) {
  const [visible, setVisible] = useState(false)
  const [animate, setAnimate] = useState(false)
  const modalRef = useRef(null)
  const previousActiveElement = useRef(null)

  // Handle open/close animations
  useEffect(() => {
    if (isOpen) {
      setVisible(true)
      // Small delay to trigger CSS transition
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setAnimate(true)
        })
      })
    } else {
      setAnimate(false)
      const timer = setTimeout(() => {
        setVisible(false)
      }, 150)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  // Handle Escape key
  const handleKeyDown = useCallback(
    (event) => {
      if (closeOnEsc && event.key === 'Escape') {
        onClose()
      }
    },
    [closeOnEsc, onClose]
  )

  // Handle overlay click
  const handleOverlayClick = useCallback(
    (event) => {
      if (closeOnOverlay && event.target === event.currentTarget) {
        onClose()
      }
    },
    [closeOnOverlay, onClose]
  )

  // Focus trap
  useEffect(() => {
    if (!visible || !modalRef.current) return

    // Store previously focused element
    previousActiveElement.current = document.activeElement

    // Get all focusable elements
    const focusableElements = modalRef.current.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    // Focus first element
    if (firstElement) {
      firstElement.focus()
    }

    // Handle tab key for focus trap
    const handleTab = (event) => {
      if (event.key !== 'Tab') return

      if (event.shiftKey) {
        if (document.activeElement === firstElement) {
          event.preventDefault()
          lastElement?.focus()
        }
      } else {
        if (document.activeElement === lastElement) {
          event.preventDefault()
          firstElement?.focus()
        }
      }
    }

    document.addEventListener('keydown', handleTab)

    return () => {
      document.removeEventListener('keydown', handleTab)
      // Restore focus when modal closes
      if (previousActiveElement.current) {
        previousActiveElement.current.focus()
      }
    }
  }, [visible])

  // Escape key listener
  useEffect(() => {
    if (!visible) return

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [visible, handleKeyDown])

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (visible) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }

    return () => {
      document.body.style.overflow = ''
    }
  }, [visible])

  // Don't render if not visible
  if (!visible) return null

  const modalContent = (
    <div
      className={cn(
        'fixed inset-0 z-50',
        'flex items-center justify-center p-4',
        'bg-gray-900/50 backdrop-blur-sm',
        'transition-opacity duration-150',
        animate ? 'opacity-100' : 'opacity-0'
      )}
      onClick={handleOverlayClick}
      aria-modal="true"
      role="dialog"
    >
      <div
        ref={modalRef}
        className={cn(
          'bg-white rounded-2xl border border-gray-200 shadow-xl',
          'w-full max-h-[90vh] overflow-y-auto',
          'transition-all duration-150',
          animate
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-95 translate-y-2',
          sizeStyles[size],
          className
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )

  return ReactDOM.createPortal(modalContent, document.body)
}

// Attach sub-components
Modal.Header = ModalHeader
Modal.Body = ModalBody
Modal.Footer = ModalFooter

export default Modal
