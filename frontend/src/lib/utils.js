import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
export function getStatusVariant(status) {
    const map = {
      'TODO':        'todo',
      'IN_PROGRESS': 'inprogress',
      'STANDBY':     'standby',
      'DONE':        'done',
    }
    return map[status] || 'todo'
  }
  
  export function getStatusLabel(status) {
    const map = {
      'TODO':        'To Do',
      'IN_PROGRESS': 'In Progress',
      'STANDBY':     'Standby',
      'DONE':        'Done',
    }
    return map[status] || status
  }
  
  export function getMeetingVariant(isContentValidated, meetingSummary) {
    if (isContentValidated) return 'validated_meeting'
    if (meetingSummary)     return 'completed'
    return 'planned'
  }
  
  // Validation.status is boolean in backend
  export function getValidationVariant(status) {
    return status === true ? 'validated' : 'invalidated'
  }
  
  export function getRoleVariant(role) {
    const map = {
      'student':             'student',
      'academic_supervisor': 'university',
      'company_supervisor':  'company',
    }
    return map[role] || 'student'
  }
  
  export function getRoleLabel(role) {
    const map = {
      'student':             'Student',
      'academic_supervisor': 'Univ. Supervisor',
      'company_supervisor':  'Co. Supervisor',
    }
    return map[role] || role
  }