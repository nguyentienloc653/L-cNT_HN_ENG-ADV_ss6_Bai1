import {useEffect, useState} from 'react';

const DEFAULT_FORM = {
  roomId: '1',
  owner: 'Nam',
  title: '',
  date: '2026-12-16',
  startTime: '09:00',
  endTime: '10:00',
};

export default function BookingForm({prefill}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => ({
    ...DEFAULT_FORM,
    ...(prefill?.roomId ? {roomId: prefill.roomId} : {}),
    ...(prefill?.date ? {date: prefill.date} : {}),
  }));
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng');
        return response.json();
      })
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch(() => {
        if (active) {
          setFeedback({type: 'error', text: 'Không thể tải danh sách phòng họp. Vui lòng thử lại.'});
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!prefill) return;
    setForm((prev) => ({
      ...prev,
      roomId: prefill.roomId || prev.roomId,
      date: prefill.date || prev.date,
    }));
    setFeedback(null);
  }, [prefill]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setFeedback({type: 'error', text: 'Vui lòng nhập nội dung cuộc họp.'});
      return;
    }
    if (!form.date || !form.startTime || !form.endTime || form.endTime <= form.startTime) {
      setFeedback({type: 'error', text: 'Giờ kết thúc phải sau giờ bắt đầu.'});
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({...form, title: form.title.trim()}),
      });
      const result = await response.json();
      if (response.ok) {
        setFeedback({type: 'success', text: 'Đã đặt phòng thành công.'});
        setForm((prev) => ({...prev, title: ''}));
      } else {
        setFeedback({type: 'error', text: result.error || 'Không thể đặt phòng. Vui lòng thử lại.'});
      }
    } catch {
      setFeedback({type: 'error', text: 'Có lỗi kết nối máy chủ. Vui lòng thử lại.'});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Đặt phòng</h1>
      <form className="booking-card" onSubmit={submit}>
        <label className="form-field">
          <span className="form-label">Phòng</span>
          <select {...field('roomId')}>
            {rooms.map((room) => (
              <option key={room.id} value={String(room.id)}>
                {room.name}
              </option>
            ))}
          </select>
        </label>
        <label className="form-field">
          <span className="form-label">Nội dung</span>
          <input placeholder="Ví dụ: Họp nhóm tuần" {...field('title')} />
        </label>
        <label className="form-field">
          <span className="form-label">Ngày</span>
          <input type="date" {...field('date')} />
        </label>
        <div className="form-row">
          <label className="form-field">
            <span className="form-label">Từ</span>
            <input type="time" {...field('startTime')} />
          </label>
          <label className="form-field">
            <span className="form-label">Đến</span>
            <input type="time" {...field('endTime')} />
          </label>
        </div>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Đang đặt phòng...' : 'Đặt phòng'}
        </button>
        {feedback && (
          <p role="status" className={`feedback ${feedback.type === 'success' ? 'feedback-success' : 'feedback-error'}`}>
            {feedback.text}
          </p>
        )}
      </form>
    </section>
  );
}
