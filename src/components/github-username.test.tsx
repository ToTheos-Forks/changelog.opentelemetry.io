/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

import { render, screen } from '@testing-library/react';
import { GitHubUsername } from './github-username';

describe('GitHubUsername', () => {
  it('renders the username with @ prefix', () => {
    render(<GitHubUsername username="octocat" />);
    expect(screen.getByText('@octocat')).toBeInTheDocument();
  });

  it('renders a link to the GitHub profile', () => {
    render(<GitHubUsername username="octocat" />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', 'https://github.com/octocat');
  });

  it('opens the link in a new tab', () => {
    render(<GitHubUsername username="octocat" />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('has correct rel attribute for security', () => {
    render(<GitHubUsername username="octocat" />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('has the correct CSS classes', () => {
    render(<GitHubUsername username="octocat" />);
    const link = screen.getByRole('link');
    expect(link).toHaveClass('text-blue-600', 'dark:text-blue-400', 'hover:underline');
  });

  it('renders different usernames correctly', () => {
    const { rerender } = render(<GitHubUsername username="user123" />);
    expect(screen.getByText('@user123')).toBeInTheDocument();

    rerender(<GitHubUsername username="another-user" />);
    expect(screen.getByText('@another-user')).toBeInTheDocument();
  });
});
