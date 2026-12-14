import {useCallback, useEffect, useState} from 'react';
import {formatDateVN} from './utils/date.js';

const CURRENT_USER = 'Nam';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`);
      if (!response.ok) throw new Error('fetch-error');
      const data = await response.json();
      setBookings(data);
    } catch {
      setFeedback({type: 'error', text: 'Không thể tải danh sách lịch của bạn. Vui lòng thử lại.'});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    setCancelling(true);
    setFeedback(null);
    try {
      const response = await fetch(`/api/bookings/${pendingCancel.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        setFeedback({type: 'error', text: result.error || 'Không thể hủy lịch. Vui lòng thử lại.'});
      } else {
        setFeedback({type: 'success', text: `Đã hủy lịch "${pendingCancel.title}" thành công.`});
        setPendingCancel(null);
        await loadBookings();
      }
    } catch {
      setFeedback({type: 'error', text: 'Có lỗi kết nối máy chủ. Vui lòng thử lại.'});
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Lịch của tôi</h1>

      {feedback && (
        <p role="status" className={`feedback ${feedback.type === 'success' ? 'feedback-success' : 'feedback-error'}`}>
          {feedback.text}
        </p>
      )}

      {loading ? (
        <p className="state-text">Đang tải lịch đặt phòng...</p>
      ) : bookings.length === 0 ? (
        <p className="state-text">Bạn chưa có lịch đặt phòng nào.</p>
      ) : (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            return (
              <article key={booking.id} className="info-card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-line">{booking.roomName}</p>
                <p className="card-line">
                  {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                </p>
                <div>
                  <span className={`status-badge ${isCancelled ? 'status-cancelled' : 'status-booked'}`}>
                    {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                  </span>
                </div>
                {!isCancelled && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-outline-danger"
                      onClick={() => setPendingCancel(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {pendingCancel && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => {
            if (!cancelling) setPendingCancel(null);
          }}
        >
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-body">
              Bạn có chắc chắn muốn hủy lịch &ldquo;{pendingCancel.title}&rdquo; tại {pendingCancel.roomName} (
              {formatDateVN(pendingCancel.date)} · {pendingCancel.startTime}–{pendingCancel.endTime}) không?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={cancelling}
                onClick={() => setPendingCancel(null)}
              >
                Không hủy
              </button>
              <button type="button" className="btn-primary" disabled={cancelling} onClick={confirmCancel}>
                {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
