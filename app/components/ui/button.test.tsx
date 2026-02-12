import { describe, test, expect, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { Button } from '~/components/ui/button'

describe('Button Component', () => {
  test('renders button with text', async () => {
    const screen = render(<Button>Click me</Button>)
    await expect.element(screen.getByRole('button', { name: /click me/i })).toBeVisible()
  })

  test('calls onClick handler when clicked', async () => {
    const handleClick = vi.fn()
    const screen = render(<Button onClick={handleClick}>Click me</Button>)

    const button = screen.getByRole('button', { name: /click me/i })
    await button.click() // Klik direkte på locator!

    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  test('does not call onClick when disabled', async () => {
    const handleClick = vi.fn()
    const screen = render(<Button onClick={handleClick} disabled>Disabled</Button>)

    const button = screen.getByRole('button', { name: /disabled/i })
    await expect.element(button).toBeDisabled()

    // Try to click (should not work)
    try {
      await button.click()
    } catch (e) {
      // Expected - disabled buttons can't be clicked
    }

    expect(handleClick).not.toHaveBeenCalled()
  })

  test('renders with different variants', async () => {
    const variants = ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link'] as const

    for (const variant of variants) {
      const screen = render(<Button variant={variant}>{variant}</Button>)
      await expect.element(screen.getByRole('button', { name: new RegExp(variant, 'i') })).toBeVisible()
    }
  })

  test('renders with different sizes', async () => {
    const sizes = ['default', 'sm', 'lg', 'icon'] as const

    for (const size of sizes) {
      const screen = render(<Button size={size}>Button</Button>)
      await expect.element(screen.getByRole('button', { name: /button/i })).toBeVisible()
    }
  })

  test('supports multiple clicks', async () => {
    const handleClick = vi.fn()
    const screen = render(<Button onClick={handleClick}>Multi-click</Button>)

    const button = screen.getByRole('button')

    await button.click()
    await button.click()
    await button.click()

    expect(handleClick).toHaveBeenCalledTimes(3)
  })
})
