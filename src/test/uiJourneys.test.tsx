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

  it('searches dashboard activity from the top navigation', async () => {
    window.history.pushState({}, '', '/dashboard/student');
    render(<App />);

    const user = userEvent.setup();
    const search = await screen.findByRole('textbox', {
      name: /Search opportunities, companies, and alumni/i,
    });
    await user.type(search, '10:30');
    await user.keyboard('{Enter}');

    expect(await screen.findByText(/Showing dashboard matches for/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Rohan Verma confirmed your Sunday 10:30 AM IST mentorship session/i)
    ).toBeInTheDocument();
  });

  it('saves editable profile details from account settings', async () => {
    window.history.pushState({}, '', '/settings#profile');
    render(<App />);

    const user = userEvent.setup();
    const nameInput = await screen.findByRole('textbox', { name: /Full name/i });
    await user.clear(nameInput);
    await user.type(nameInput, 'Aarav Sharma Updated');
    await user.click(screen.getByRole('button', { name: /Save Profile/i }));

    expect(await screen.findByText('Profile saved')).toBeInTheDocument();
    expect(screen.getByText('Aarav Sharma Updated')).toBeInTheDocument();
  });

  it('updates the account avatar with an accepted image upload', async () => {
    window.history.pushState({}, '', '/settings#profile');
    render(<App />);

    const user = userEvent.setup();
    const photo = new File(['image data'], 'profile.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText(/Upload profile photo/i), photo);

    expect(await screen.findByText('Profile photo updated')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Open profile menu/i }).querySelector('img')
    ).toBeInTheDocument();
  });

  it('updates the account email in demo mode', async () => {
    window.history.pushState({}, '', '/settings#profile');
    render(<App />);

    const user = userEvent.setup();
    const emailInput = await screen.findByRole('textbox', { name: /Sign-in email/i });
    await user.clear(emailInput);
    await user.type(emailInput, 'aarav.new@nexalum.edu');
    await user.click(screen.getByRole('button', { name: /Update email/i }));

    expect(await screen.findByText('Email updated')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Open profile menu/i }));
    expect(screen.getByText('aarav.new@nexalum.edu')).toBeInTheDocument();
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
