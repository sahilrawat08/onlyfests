import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';

function EventDetail() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    try {
      const res = await api.get(`/events/${id}`);
      setEvent(res.data);
    } catch (error) {
      console.error('Failed to fetch event:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading event...</div>;
  if (!event) return <div>Event not found</div>;

  return (
    <div style={{ padding: '20px' }}>
      <Link to="/events">← Back to Events</Link>
      <h1>{event.title}</h1>
      <p>{event.description}</p>
      <p><strong>Venue:</strong> {event.venue}</p>
      <p><strong>Start:</strong> {new Date(event.startAt).toLocaleString()}</p>
      <p><strong>End:</strong> {new Date(event.endAt).toLocaleString()}</p>
      <p><strong>Points on Check-in:</strong> {event.pointsOnCheckin}</p>
      <Link to="/scan" style={{ display: 'inline-block', marginTop: '20px', padding: '10px 20px', background: '#007bff', color: 'white', textDecoration: 'none', borderRadius: '5px' }}>
        Check In
      </Link>
    </div>
  );
}

export default EventDetail;

