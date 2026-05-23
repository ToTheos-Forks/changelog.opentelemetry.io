/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

import { render, screen } from '@testing-library/react';
import { CommitSha } from './commit-sha';

describe('CommitSha', () => {
  const mockSha = 'abc123def456789';
  const mockRepoFullName = 'owner/repo';

  it('renders the shortened commit SHA (first 7 characters)', () => {
    render(<CommitSha sha={mockSha} repoFullName={mockRepoFullName} />);
    expect(screen.getByText('abc123d')).toBeInTheDocument();
  });

  it('renders a link to the GitHub commit page', () => {
    render(<CommitSha sha={mockSha} repoFullName={mockRepoFullName} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute(
      'href',
      `https://github.com/${mockRepoFullName}/commit/${mockSha}`
    );
  });

  it('opens the link in a new tab', () => {
    render(<CommitSha sha={mockSha} repoFullName={mockRepoFullName} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('has rel="noopener noreferrer" for security', () => {
    render(<CommitSha sha={mockSha} repoFullName={mockRepoFullName} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('applies the correct CSS classes', () => {
    render(<CommitSha sha={mockSha} repoFullName={mockRepoFullName} />);
    const link = screen.getByRole('link');
    expect(link).toHaveClass(
      'font-mono',
      'text-blue-600',
      'dark:text-blue-400',
      'hover:underline'
    );
  });

  it('uses the font-mono class for monospace font', () => {
    render(<CommitSha sha={mockSha} repoFullName={mockRepoFullName} />);
    expect(screen.getByRole('link')).toHaveClass('font-mono');
  });
});
