import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

function QRScanner() {
  const [qrPayload, setQrPayload] = useState('');
  const [eventId, setEventId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleCheckIn = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await api.post(`/checkin/${eventId}`, {
        qrPayload,
        lat: null, // Will be filled by actual QR scanner
        lng: null
      });
      setSuccess(`Check-in successful! Earned ${res.data.newPoints} points.`);
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Check-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '500px', margin: '0 auto' }}>
      <h1>QR Scanner</h1>
      <p>For MVP: Enter QR payload and event ID manually</p>
      {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}
      {success && <div style={{ color: 'green', marginBottom: '10px' }}>{success}</div>}
      <form onSubmit={handleCheckIn}>
        <div style={{ marginBottom: '15px' }}>
          <label>Event ID:</label>
          <input
            type="text"
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            required
            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
          />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <label>QR Payload:</label>
          <input
            type="text"
            value={qrPayload}
            onChange={(e) => setQrPayload(e.target.value)}
            required
            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
          />
        </div>
        <button type="submit" disabled={loading} style={{ width: '100%', padding: '10px' }}>
          {loading ? 'Checking in...' : 'Check In'}
        </button>
      </form>
    </div>
  );
}

export default QRScanner;

