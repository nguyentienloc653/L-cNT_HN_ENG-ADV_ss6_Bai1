import {useState} from 'react';
import BookingForm from './BookingForm.jsx';
import MyBookingsPage from './MyBookingsPage.jsx';
import RoomsPage from './RoomsPage.jsx';

const NAV_ITEMS = [
  {id: 'book', label: 'Đặt phòng'},
  {id: 'rooms', label: 'Phòng họp'},
  {id: 'my-bookings', label: 'Lịch của tôi'},
];

export default function App() {
  const [activeTab, setActiveTab] = useState('book');
  const [bookingPrefill, setBookingPrefill] = useState(null);

  const handleBookFromRoom = (roomId, date) => {
    setBookingPrefill({roomId, date, token: Date.now()});
    setActiveTab('book');
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <span className="brand-title">Đặt phòng họp</span>
          <nav className="main-nav" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-link${active ? ' nav-link-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setActiveTab(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'book' && <BookingForm prefill={bookingPrefill} />}
        {activeTab === 'rooms' && <RoomsPage onBookRoom={handleBookFromRoom} />}
        {activeTab === 'my-bookings' && <MyBookingsPage />}
      </main>
    </div>
  );
}
