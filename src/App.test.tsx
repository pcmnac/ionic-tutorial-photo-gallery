import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: vi.fn().mockResolvedValue({ value: null }),
    set: vi.fn(),
  },
}));

import App from './App';

describe('App', () => {
  it('renders the tab bar and redirects to the first tab', async () => {
    render(<App />);
    expect(await screen.findByText('Tab 1 page')).toBeInTheDocument();
    expect(screen.getByText('Photos')).toBeInTheDocument();
  });
});
