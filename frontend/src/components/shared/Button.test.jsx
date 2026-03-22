import { describe, it } from 'vitest'
import { render } from '@testing-library/react'
import { Button } from './Button.jsx'

describe('Button', () => {
  it('renders without crashing', () => {
    render(<Button>Test</Button>)
  })
})
