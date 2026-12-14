import {useEffect, useState} from 'react';
import {formatDateVN} from './utils/date.js';

const DEFAULT_FILTER_DATE = '2026-12-14';

export default function RoomsPage({onBookRoom}) {
  const [selectedDate, setSelectedDate] = useState(DEFAULT_FILTER_DATE);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      fetch('/api/rooms').then((res) => {
        if (!res.ok) throw new Error('rooms');
        return res.json();
      }),
      fetch(`/api/bookings?date=${encodeURIComponent(selectedDate)}&status=booked`).then((res) => {
        if (!res.ok) throw new Error('bookings');
        return res.json();
      }),
    ])
      .then(([roomsData, bookingsData]) => {
        if (!active) return;
        setRooms(roomsData);
        setBookings(bookingsData);
      })
      .catch(() => {
        if (active) setError('Không thể tải dữ liệu phòng họp. Vui lòng thử lại.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedDate]);

  const bookingsByRoom = bookings.reduce((acc, booking) => {
    if (!acc[booking.roomId]) acc[booking.roomId] = [];
    acc[booking.roomId].push(booking);
    return acc;
  }, {});

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="toolbar">
        <label className="date-picker-pill">
          <span>Ngày: {formatDateVN(selectedDate)}</span>
          <input
            type="date"
            className="date-picker-input"
            aria-label="Chọn ngày"
            value={selectedDate}
            onChange={(event) => {
              if (event.target.value) setSelectedDate(event.target.value);
            }}
            onClick={(event) => {
              try {
                event.currentTarget.showPicker?.();
              } catch {
                // Browsers that restrict showPicker fall back to default input behavior.
              }
            }}
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="feedback feedback-error">
          {error}
        </p>
      )}

      {loading ? (
        <p className="state-text">Đang tải danh sách phòng họp...</p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => {
            const roomBookings = bookingsByRoom[room.id] || [];
            return (
              <article key={room.id} className="info-card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-line">Sức chứa: {room.capacity} người</p>
                <div className="card-slots">
                  {roomBookings.length === 0 ? (
                    <p className="card-line">Còn trống cả ngày</p>
                  ) : (
                    roomBookings.map((booking) => (
                      <p key={booking.id} className="card-line">
                        {booking.startTime}–{booking.endTime} đã đặt
                      </p>
                    ))
                  )}
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(String(room.id), selectedDate)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
