/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChangelogEntry } from './entry';

describe('ChangelogEntry', () => {
  it('should accept a valid changelog entry with all required fields', () => {
    const entry: ChangelogEntry = {
      id: 1,
      title: 'Test Entry',
      description: 'This is a test description',
      date: '2024-01-01',
      metadata: {
        sourceRepo: 'https://github.com/example/repo',
        state: 'opened',
        url: 'https://github.com/example/repo/pull/1',
        author: 'test-author',
      },
    };

    expect(entry.id).toBe(1);
    expect(entry.title).toBe('Test Entry');
    expect(entry.description).toBe('This is a test description');
    expect(entry.date).toBe('2024-01-01');
    expect(entry.metadata.sourceRepo).toBe('https://github.com/example/repo');
    expect(entry.metadata.state).toBe('opened');
    expect(entry.metadata.url).toBe('https://github.com/example/repo/pull/1');
    expect(entry.metadata.author).toBe('test-author');
  });

  it('should accept all valid state values', () => {
    const states: Array<'opened' | 'merged' | 'released' | 'closed'> = [
      'opened',
      'merged',
      'released',
      'closed',
    ];

    states.forEach((state) => {
      const entry: ChangelogEntry = {
        id: 1,
        title: 'Test',
        description: 'Test',
        date: '2024-01-01',
        metadata: {
          sourceRepo: 'repo',
          state,
          url: 'https://example.com',
          author: 'author',
        },
      };
      expect(entry.metadata.state).toBe(state);
    });
  });

  it('should accept different id values', () => {
    const entry: ChangelogEntry = {
      id: 999,
      title: 'Test',
      description: 'Test',
      date: '2024-01-01',
      metadata: {
        sourceRepo: 'repo',
        state: 'merged',
        url: 'https://example.com',
        author: 'author',
      },
    };
    expect(entry.id).toBe(999);
  });

  it('should accept different date formats', () => {
    const dates = ['2024-01-01', '2024-12-31T23:59:59Z', '2024/01/01'];

    dates.forEach((date) => {
      const entry: ChangelogEntry = {
        id: 1,
        title: 'Test',
        description: 'Test',
        date,
        metadata: {
          sourceRepo: 'repo',
          state: 'merged',
          url: 'https://example.com',
          author: 'author',
        },
      };
      expect(entry.date).toBe(date);
    });
  });
});
