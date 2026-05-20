/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

import { fireEvent, render, screen } from "@testing-library/react"
import { Input } from "./input"

describe("Input", () => {
  it("renders an input element", () => {
    render(<Input />)
    const input = screen.getByRole("textbox")
    expect(input).toBeInTheDocument()
  })

  it("applies the data-slot attribute", () => {
    render(<Input />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveAttribute("data-slot", "input")
  })

  it("renders with type text by default", () => {
    render(<Input />)
    const input = screen.getByRole<HTMLInputElement>("textbox")
    expect(input.type).toBe("text")
  })

  it("renders with specified type", () => {
    render(<Input type="password" data-testid="test-input" />)
    const input = screen.getByTestId("test-input")
    expect(input).toHaveAttribute("type", "password")
  })

  it("renders with specified type for email", () => {
    render(<Input type="email" />)
    const input = screen.getByRole<HTMLInputElement>("textbox")
    expect(input.type).toBe("email")
  })

  it("renders with specified type for number", () => {
    render(<Input type="number" />)
    const input = screen.getByRole<HTMLInputElement>("spinbutton")
    expect(input.type).toBe("number")
  })

  it("forwards className prop", () => {
    render(<Input className="custom-class" />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveClass("custom-class")
  })

  it("includes default base classes", () => {
    render(<Input />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveClass("flex")
    expect(input).toHaveClass("h-9")
    expect(input).toHaveClass("w-full")
    expect(input).toHaveClass("rounded-md")
    expect(input).toHaveClass("border")
  })

  it("forwards additional props to the input element", () => {
    render(<Input placeholder="Enter text" disabled data-testid="test-input" />)
    const input = screen.getByTestId("test-input")
    expect(input).toHaveAttribute("placeholder", "Enter text")
    expect(input).toBeDisabled()
  })

  it("forwards id prop", () => {
    render(<Input id="test-id" />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveAttribute("id", "test-id")
  })

  it("forwards name prop", () => {
    render(<Input name="test-name" />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveAttribute("name", "test-name")
  })

  it("forwards value prop", () => {
    render(<Input value="test-value" />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveValue("test-value")
  })

  it("forwards defaultValue prop", () => {
    render(<Input defaultValue="default-value" />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveValue("default-value")
  })

  it("forwards required prop", () => {
    render(<Input required />)
    const input = screen.getByRole("textbox")
    expect(input).toBeRequired()
  })

  it("forwards readOnly prop", () => {
    render(<Input readOnly />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveAttribute("readonly")
  })

  it("forwards autoFocus prop", () => {
    const { container } = render(<Input autoFocus data-testid="test-input" />)
    const input = screen.getByTestId("test-input")
    expect(input).toHaveFocus()
  })

  it("forwards aria-label prop", () => {
    render(<Input aria-label="Test label" />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveAttribute("aria-label", "Test label")
  })

  it("forwards aria-labelledby prop", () => {
    render(<Input aria-labelledby="label-id" />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveAttribute("aria-labelledby", "label-id")
  })

  it("forwards aria-invalid prop", () => {
    render(<Input aria-invalid="true" />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveAttribute("aria-invalid", "true")
  })

  it("forwards onChange handler", () => {
    const handleChange = jest.fn()
    render(<Input onChange={handleChange} />)
    const input = screen.getByRole("textbox") as HTMLInputElement
    fireEvent.change(input, { target: { value: "new value" } })
    expect(handleChange).toHaveBeenCalledTimes(1)
  })

  it("forwards onBlur handler", () => {
    const handleBlur = jest.fn()
    render(<Input onBlur={handleBlur} />)
    const input = screen.getByRole("textbox")
    fireEvent.blur(input)
    expect(handleBlur).toHaveBeenCalledTimes(1)
  })

  it("forwards onFocus handler", () => {
    const handleFocus = jest.fn()
    render(<Input onFocus={handleFocus} />)
    const input = screen.getByRole("textbox")
    fireEvent.focus(input)
    expect(handleFocus).toHaveBeenCalledTimes(1)
  })

  it("forwards onKeyDown handler", () => {
    const handleKeyDown = jest.fn()
    render(<Input onKeyDown={handleKeyDown} />)
    const input = screen.getByRole("textbox")
    fireEvent.keyDown(input, { key: "Enter" })
    expect(handleKeyDown).toHaveBeenCalledTimes(1)
  })
})
