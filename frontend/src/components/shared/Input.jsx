import React, { useId } from 'react'
import { cn } from '@/lib/utils'

/**
 * Warning icon for error messages
 */
const WarningIcon = ({ className }) => (
  <svg
    className={cn('w-3 h-3', className)}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
    />
  </svg>
)

/**
 * Chevron down icon for Select
 */
const ChevronDownIcon = ({ className }) => (
  <svg
    className={cn('w-4 h-4', className)}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
  </svg>
)

/**
 * Calendar icon for DateInput
 */
const CalendarIcon = ({ className }) => (
  <svg
    className={cn('w-4 h-4', className)}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
    />
  </svg>
)

/**
 * Base field styles shared across all input types
 */
const baseFieldStyles = cn(
  'w-full rounded-lg border border-gray-200 bg-white',
  'px-3 py-2 text-sm text-gray-900',
  'placeholder:text-gray-400',
  'transition-colors duration-150',
  'outline-none'
)

const focusStyles = 'focus:ring-2 focus:ring-primary-300 focus:border-primary-400'
const errorStyles = 'ring-2 ring-red-300 border-red-400'
const disabledStyles = 'disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed disabled:opacity-60'
const readOnlyStyles = 'read-only:bg-gray-50 read-only:cursor-default'

/**
 * FieldWrapper - Wraps inputs with label, hint, and error message
 *
 * @param {Object} props
 * @param {string} [props.label] - Field label
 * @param {string} [props.hint] - Hint text below input
 * @param {string} [props.error] - Error message
 * @param {boolean} [props.required] - Show required asterisk
 * @param {string} [props.htmlFor] - ID for label's htmlFor attribute
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.ReactNode} props.children - Input element
 */
export function FieldWrapper({
  label,
  hint,
  error,
  required,
  htmlFor,
  className,
  children,
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="text-sm font-medium text-gray-700"
        >
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {children}
      </div>
      {hint && !error && (
        <p className="text-xs text-gray-400">{hint}</p>
      )}
      {error && (
        <p className="flex items-center gap-1 text-xs text-red-500">
          <WarningIcon />
          {error}
        </p>
      )}
    </div>
  )
}

/**
 * Input - Standard text input component
 *
 * @param {Object} props
 * @param {string} [props.label] - Field label
 * @param {string} [props.hint] - Hint text below input
 * @param {string} [props.error] - Error message
 * @param {boolean} [props.required] - Show required asterisk
 * @param {React.ReactNode} [props.iconLeft] - Icon on the left (16x16)
 * @param {React.ReactNode} [props.iconRight] - Icon on the right (16x16)
 * @param {boolean} [props.disabled] - Disabled state
 * @param {boolean} [props.readOnly] - Read-only state
 * @param {string} [props.className] - Additional CSS classes for wrapper
 * @param {string} [props.inputClassName] - Additional CSS classes for input
 * @param {string} [props.id] - Input ID (auto-generated if not provided)
 * @param {string} [props.type] - Input type
 * @param {string} [props.placeholder] - Placeholder text
 * @param {string} [props.value] - Input value
 * @param {Function} [props.onChange] - Change handler
 */
export function Input({
  label,
  hint,
  error,
  required,
  iconLeft,
  iconRight,
  disabled,
  readOnly,
  className,
  inputClassName,
  id,
  ...props
}) {
  const generatedId = useId()
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : generatedId)

  return (
    <FieldWrapper
      label={label}
      hint={hint}
      error={error}
      required={required}
      htmlFor={inputId}
      className={className}
    >
      {iconLeft && (
        <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
          <span className="w-4 h-4 text-gray-400">{iconLeft}</span>
        </span>
      )}
      <input
        id={inputId}
        disabled={disabled}
        readOnly={readOnly}
        className={cn(
          baseFieldStyles,
          'h-9',
          focusStyles,
          error && errorStyles,
          disabledStyles,
          readOnlyStyles,
          iconLeft && 'pl-9',
          iconRight && 'pr-9',
          inputClassName
        )}
        {...props}
      />
      {iconRight && (
        <span className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
          <span className="w-4 h-4 text-gray-400">{iconRight}</span>
        </span>
      )}
    </FieldWrapper>
  )
}

/**
 * Textarea - Multi-line text input component
 *
 * @param {Object} props
 * @param {string} [props.label] - Field label
 * @param {string} [props.hint] - Hint text below input
 * @param {string} [props.error] - Error message
 * @param {boolean} [props.required] - Show required asterisk
 * @param {number} [props.rows=3] - Number of visible rows
 * @param {boolean} [props.disabled] - Disabled state
 * @param {boolean} [props.readOnly] - Read-only state
 * @param {string} [props.className] - Additional CSS classes for wrapper
 * @param {string} [props.textareaClassName] - Additional CSS classes for textarea
 * @param {string} [props.id] - Textarea ID (auto-generated if not provided)
 */
export function Textarea({
  label,
  hint,
  error,
  required,
  rows = 3,
  disabled,
  readOnly,
  className,
  textareaClassName,
  id,
  ...props
}) {
  const generatedId = useId()
  const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : generatedId)

  return (
    <FieldWrapper
      label={label}
      hint={hint}
      error={error}
      required={required}
      htmlFor={textareaId}
      className={className}
    >
      <textarea
        id={textareaId}
        rows={rows}
        disabled={disabled}
        readOnly={readOnly}
        className={cn(
          baseFieldStyles,
          'min-h-[80px] resize-y',
          focusStyles,
          error && errorStyles,
          disabledStyles,
          readOnlyStyles,
          textareaClassName
        )}
        {...props}
      />
    </FieldWrapper>
  )
}

/**
 * Select - Dropdown select component
 *
 * @param {Object} props
 * @param {string} [props.label] - Field label
 * @param {string} [props.hint] - Hint text below input
 * @param {string} [props.error] - Error message
 * @param {boolean} [props.required] - Show required asterisk
 * @param {boolean} [props.disabled] - Disabled state
 * @param {Array<{value: string, label: string}>} props.options - Select options
 * @param {string} [props.placeholder] - Placeholder shown as first disabled option
 * @param {string} [props.className] - Additional CSS classes for wrapper
 * @param {string} [props.selectClassName] - Additional CSS classes for select
 * @param {string} [props.id] - Select ID (auto-generated if not provided)
 */
export function Select({
  label,
  hint,
  error,
  required,
  disabled,
  options = [],
  placeholder,
  className,
  selectClassName,
  id,
  ...props
}) {
  const generatedId = useId()
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : generatedId)

  return (
    <FieldWrapper
      label={label}
      hint={hint}
      error={error}
      required={required}
      htmlFor={selectId}
      className={className}
    >
      <select
        id={selectId}
        disabled={disabled}
        className={cn(
          baseFieldStyles,
          'h-9 appearance-none pr-9 cursor-pointer',
          focusStyles,
          error && errorStyles,
          disabledStyles,
          selectClassName
        )}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <span className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
        <ChevronDownIcon className="text-gray-400" />
      </span>
    </FieldWrapper>
  )
}

/**
 * DateInput - Date picker input component
 *
 * @param {Object} props
 * @param {string} [props.label] - Field label
 * @param {string} [props.hint] - Hint text below input
 * @param {string} [props.error] - Error message
 * @param {boolean} [props.required] - Show required asterisk
 * @param {boolean} [props.disabled] - Disabled state
 * @param {string} [props.className] - Additional CSS classes for wrapper
 * @param {string} [props.inputClassName] - Additional CSS classes for input
 * @param {string} [props.id] - Input ID (auto-generated if not provided)
 */
export function DateInput({
  label,
  hint,
  error,
  required,
  disabled,
  className,
  inputClassName,
  id,
  ...props
}) {
  const generatedId = useId()
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : generatedId)

  return (
    <FieldWrapper
      label={label}
      hint={hint}
      error={error}
      required={required}
      htmlFor={inputId}
      className={className}
    >
      <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none z-10">
        <CalendarIcon className="text-gray-400" />
      </span>
      <input
        id={inputId}
        type="date"
        disabled={disabled}
        className={cn(
          baseFieldStyles,
          'h-9 pl-9',
          focusStyles,
          error && errorStyles,
          disabledStyles,
          '[&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer',
          inputClassName
        )}
        {...props}
      />
    </FieldWrapper>
  )
}

/**
 * FormRow - Layout helper for side-by-side fields
 *
 * @param {Object} props
 * @param {2 | 3} [props.cols=2] - Number of columns
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.ReactNode} props.children - Form fields
 */
export function FormRow({ cols = 2, className, children }) {
  const colStyles = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
  }

  return (
    <div className={cn('grid gap-4', colStyles[cols], className)}>
      {children}
    </div>
  )
}

export default Input
