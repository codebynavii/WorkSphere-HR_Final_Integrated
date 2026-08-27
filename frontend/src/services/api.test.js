import { describe, expect, it } from 'vitest';
import { extractErrorMessage } from './api';

describe('extractErrorMessage', () => {
  it('prefers the backend-provided message field', () => {
    const error = { response: { data: { message: 'Unable to save employee.' } } };
    expect(extractErrorMessage(error)).toBe('Unable to save employee.');
  });

  it('falls back to the native error message when there is no response', () => {
    const error = new Error('Network Error');
    expect(extractErrorMessage(error)).toBe('Network Error');
  });

  it('falls back to a generic message when nothing usable is present', () => {
    expect(extractErrorMessage({})).toBe('Something went wrong. Please try again.');
    expect(extractErrorMessage(undefined)).toBe('Something went wrong. Please try again.');
  });
});
