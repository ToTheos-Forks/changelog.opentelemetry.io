/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

import { fireEvent, render, screen } from "@testing-library/react"
import { Button, buttonVariants } from "./button"

describe("Button", () => {
  it("renders a button element", () => {
    render(<Button>Click me</Button>)
    const button = screen.getByRole("button", { name: /click me/i })
    expect(button).toBeInTheDocument()
  })

  it("applies default variant styles", () => {
    render(<Button>Default</Button>)
    const button = screen.getByRole("button", { name: /default/i })
    expect(button).toHaveClass("bg-primary")
    expect(button).toHaveClass("text-primary-foreground")
  })

  it("applies destructive variant styles", () => {
    render(<Button variant="destructive">Destructive</Button>)
    const button = screen.getByRole("button", { name: /destructive/i })
    expect(button).toHaveClass("bg-destructive")
    expect(button).toHaveClass("text-white")
  })

  it("applies outline variant styles", () => {
    render(<Button variant="outline">Outline</Button>)
    const button = screen.getByRole("button", { name: /outline/i })
    expect(button).toHaveClass("border")
    expect(button).toHaveClass("bg-background")
  })

  it("applies secondary variant styles", () => {
    render(<Button variant="secondary">Secondary</Button>)
    const button = screen.getByRole("button", { name: /secondary/i })
    expect(button).toHaveClass("bg-secondary")
    expect(button).toHaveClass("text-secondary-foreground")
  })

  it("applies ghost variant styles", () => {
    render(<Button variant="ghost">Ghost</Button>)
    const button = screen.getByRole("button", { name: /ghost/i })
    expect(button).toHaveClass("hover:bg-accent")
    expect(button).toHaveClass("hover:text-accent-foreground")
  })

  it("applies link variant styles", () => {
    render(<Button variant="link">Link</Button>)
    const button = screen.getByRole("button", { name: /link/i })
    expect(button).toHaveClass("text-primary")
    expect(button).toHaveClass("underline-offset-4")
  })

  it("applies default size styles", () => {
    render(<Button>Default Size</Button>)
    const button = screen.getByRole("button", { name: /default size/i })
    expect(button).toHaveClass("h-9")
    expect(button).toHaveClass("px-4")
    expect(button).toHaveClass("py-2")
  })

  it("applies sm size styles", () => {
    render(<Button size="sm">Small</Button>)
    const button = screen.getByRole("button", { name: /small/i })
    expect(button).toHaveClass("h-8")
    expect(button).toHaveClass("rounded-md")
  })

  it("applies lg size styles", () => {
    render(<Button size="lg">Large</Button>)
    const button = screen.getByRole("button", { name: /large/i })
    expect(button).toHaveClass("h-10")
    expect(button).toHaveClass("rounded-md")
  })

  it("applies icon size styles", () => {
    render(<Button size="icon" aria-label="Icon button">Icon</Button>)
    const button = screen.getByRole("button", { name: /icon button/i })
    expect(button).toHaveClass("size-9")
  })

  it("renders as a Slot component when asChild is true", () => {
    render(
      <Button asChild>
        <a href="/link">Link Button</a>
      </Button>
    )
    const link = screen.getByRole("link", { name: /link button/i })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute("href", "/link")
  })

  it("passes through additional props", () => {
    render(<Button data-testid="custom-button">Test</Button>)
    const button = screen.getByTestId("custom-button")
    expect(button).toBeInTheDocument()
  })

  it("handles click events", async () => {
    const handleClick = jest.fn()
    render(<Button onClick={handleClick}>Click me</Button>)
    const button = screen.getByRole("button", { name: /click me/i })
    fireEvent.click(button)
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it("is disabled when disabled prop is passed", () => {
    render(<Button disabled>Disabled</Button>)
    const button = screen.getByRole("button", { name: /disabled/i })
    expect(button).toBeDisabled()
  })

  it("applies custom className", () => {
    render(<Button className="custom-class">Custom</Button>)
    const button = screen.getByRole("button", { name: /custom/i })
    expect(button).toHaveClass("custom-class")
  })

  it("has data-slot attribute", () => {
    render(<Button>Data Slot</Button>)
    const button = screen.getByRole("button", { name: /data slot/i })
    expect(button).toHaveAttribute("data-slot", "button")
  })
})

describe("buttonVariants", () => {
  it("returns default variant classes", () => {
    const classes = buttonVariants({ variant: "default" })
    expect(classes).toContain("bg-primary")
    expect(classes).toContain("text-primary-foreground")
  })

  it("returns destructive variant classes", () => {
    const classes = buttonVariants({ variant: "destructive" })
    expect(classes).toContain("bg-destructive")
    expect(classes).toContain("text-white")
  })

  it("returns outline variant classes", () => {
    const classes = buttonVariants({ variant: "outline" })
    expect(classes).toContain("border")
    expect(classes).toContain("bg-background")
  })

  it("returns secondary variant classes", () => {
    const classes = buttonVariants({ variant: "secondary" })
    expect(classes).toContain("bg-secondary")
    expect(classes).toContain("text-secondary-foreground")
  })

  it("returns ghost variant classes", () => {
    const classes = buttonVariants({ variant: "ghost" })
    expect(classes).toContain("hover:bg-accent")
    expect(classes).toContain("hover:text-accent-foreground")
  })

  it("returns link variant classes", () => {
    const classes = buttonVariants({ variant: "link" })
    expect(classes).toContain("text-primary")
    expect(classes).toContain("underline-offset-4")
  })

  it("returns default size classes", () => {
    const classes = buttonVariants({ size: "default" })
    expect(classes).toContain("h-9")
    expect(classes).toContain("px-4")
    expect(classes).toContain("py-2")
  })

  it("returns sm size classes", () => {
    const classes = buttonVariants({ size: "sm" })
    expect(classes).toContain("h-8")
    expect(classes).toContain("rounded-md")
  })

  it("returns lg size classes", () => {
    const classes = buttonVariants({ size: "lg" })
    expect(classes).toContain("h-10")
    expect(classes).toContain("rounded-md")
  })

  it("returns icon size classes", () => {
    const classes = buttonVariants({ size: "icon" })
    expect(classes).toContain("size-9")
  })

  it("combines variant and size classes", () => {
    const classes = buttonVariants({ variant: "destructive", size: "lg" })
    expect(classes).toContain("bg-destructive")
    expect(classes).toContain("h-10")
  })

  it("accepts custom className", () => {
    const classes = buttonVariants({ className: "custom-class" })
    expect(classes).toContain("custom-class")
  })
})
