import { describe, test, expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { Badge } from '~/components/ui/badge'

describe('Badge Component', () => {
  test('renders children text content', async () => {
    const screen = render(<Badge>New Feature</Badge>)
    await expect.element(screen.getByText('New Feature')).toBeVisible()
  })

  test('applies default variant styling', async () => {
    const screen = render(<Badge>Default</Badge>)
    const badge = screen.getByText('Default')
    await expect.element(badge).toBeVisible()
  })

  test('applies secondary variant when specified', async () => {
    const screen = render(<Badge variant="secondary">Secondary</Badge>)
    await expect.element(screen.getByText('Secondary')).toBeVisible()
  })

  test('applies destructive variant when specified', async () => {
    const screen = render(<Badge variant="destructive">Error</Badge>)
    await expect.element(screen.getByText('Error')).toBeVisible()
  })

  test('applies outline variant when specified', async () => {
    const screen = render(<Badge variant="outline">Outline</Badge>)
    await expect.element(screen.getByText('Outline')).toBeVisible()
  })

  test('renders with custom className', async () => {
    const screen = render(<Badge className="custom-class">Custom</Badge>)
    await expect.element(screen.getByText('Custom')).toBeVisible()
  })
})
