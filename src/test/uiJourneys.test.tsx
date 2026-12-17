import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '@/App';

describe('AlumniBridge End-to-End UI Journeys', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders landing page value proposition and navigates to Company Directory', async () => {
    window.history.pushState({}, '', '/');
    render(<App />);

    expect(screen.getByText(/Connecting Alumni\./i)).toBeInTheDocument();
    expect(screen.getByText(/Explore Company Intelligence/i)).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByText(/Explore Company Intelligence/i));
    expect(await screen.findByText(/Company Directory/i)).toBeInTheDocument();
    expect(screen.getByText('Amazon')).toBeInTheDocument();
  });

  it('runs Opportunity-to-Alumni Matcher and shows transparent match reasons', async () => {
    window.history.pushState({}, '', '/matcher');
    render(<App />);

    const user = userEvent.setup();
    const runBtn = await screen.findByRole('button', {
      name: /Extract & Rank Matching Alumni/i,
    });
    await user.click(runBtn);

    expect(await screen.findByText(/Extracted Opportunity Signals/i)).toBeInTheDocument();
    expect(screen.getByText(/Priya Nair/i)).toBeInTheDocument();
    expect(screen.getByText(/Currently works at Amazon/i)).toBeInTheDocument();
  });

  it('denies Admin Dashboard access to students and grants access to College Admin', async () => {
    window.history.pushState({}, '', '/dashboard/admin');
    render(<App />);

    // Default demo user is Student
    expect(await screen.findByText(/Administrator Access Required/i)).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'College Admin' }));

    expect(await screen.findByText(/Administration & Analytics/i)).toBeInTheDocument();
    expect(screen.getByText(/Firebase & Vercel Telemetry/i)).toBeInTheDocument();
  });
});
