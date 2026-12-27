import { useEffect, useState } from 'react';
import { CheckInPassModal } from './components/CheckInPassModal';
import { CourtsView } from './components/CourtsView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { OpenPlayView } from './components/OpenPlayView';
import { ReserveView } from './components/ReserveView';
import { BookingsView } from './components/BookingsView';
import { OPEN_PLAY_SESSIONS } from './data/clubData';
import type { AppView, OpenPlayRSVP, Reservation } from './types';
import {
  generateConfirmationCode,
  getSessionDateISO,
  loadRSVPs,
  loadReservations,
  saveRSVPs,
  saveReservations,
} from './utils/storage';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [focusedCourtId, setFocusedCourtId] = useState<string | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>(() => loadReservations());
  const [rsvps, setRsvps] = useState<OpenPlayRSVP[]>(() => loadRSVPs());
  const [passReservation, setPassReservation] = useState<Reservation | null>(null);

  useEffect(() => {
    saveReservations(reservations);
  }, [reservations]);

  useEffect(() => {
    saveRSVPs(rsvps);
  }, [rsvps]);

  const handleNavigate = (view: AppView) => {
    if (view !== 'reserve') {
      setFocusedCourtId(null);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReserveCourt = (courtId: string) => {
    setFocusedCourtId(courtId);
    setActiveView('reserve');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateReservation = (booking: Reservation) => {
    setReservations((prev) => [booking, ...prev]);
  };

  const handleCancelReservation = (id: string) => {
    setReservations((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'cancelled' } : item))
    );
  };

  const handleToggleRSVP = (sessionId: string) => {
    const existing = rsvps.find((item) => item.sessionId === sessionId);
    if (existing) {
      setRsvps((prev) => prev.filter((item) => item.sessionId !== sessionId));
      return;
    }
    const session = OPEN_PLAY_SESSIONS.find((s) => s.id === sessionId);
    if (!session) return;
    const newRSVP: OpenPlayRSVP = {
      sessionId,
      date: getSessionDateISO(session),
      code: generateConfirmationCode('OP'),
      playerName: 'Guest Player',
      createdAt: new Date().toISOString(),
    };
    setRsvps((prev) => [newRSVP, ...prev]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F5] text-[#111815]">
      <Header activeView={activeView} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onReserveCourt={handleReserveCourt}
            rsvps={rsvps}
            onToggleRSVP={handleToggleRSVP}
          />
        )}

        {activeView === 'courts' && <CourtsView onReserveCourt={handleReserveCourt} />}

        {activeView === 'reserve' && (
          <ReserveView
            reservations={reservations}
            initialCourtId={focusedCourtId}
            onCreateReservation={handleCreateReservation}
            onNavigate={handleNavigate}
            onOpenPass={setPassReservation}
          />
        )}

        {activeView === 'open-play' && (
          <OpenPlayView rsvps={rsvps} onToggleRSVP={handleToggleRSVP} />
        )}

        {activeView === 'bookings' && (
          <BookingsView
            reservations={reservations}
            rsvps={rsvps}
            onCancelReservation={handleCancelReservation}
            onLeaveRSVP={handleToggleRSVP}
            onOpenPass={setPassReservation}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />

      <CheckInPassModal
        reservation={passReservation}
        onClose={() => setPassReservation(null)}
      />
    </div>
  );
}
