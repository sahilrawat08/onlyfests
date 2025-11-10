import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await api.get('/events');
      setEvents(res.data);
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading events...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>Events</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {events.map(event => (
          <Link
            key={event._id}
            to={`/events/${event._id}`}
            style={{
              padding: '20px',
              border: '1px solid #ccc',
              borderRadius: '8px',
              textDecoration: 'none',
              color: 'inherit',
              display: 'block'
            }}
          >
            <h2>{event.title}</h2>
            <p>{event.description}</p>
            <p><strong>Venue:</strong> {event.venue}</p>
            <p><strong>Points:</strong> {event.pointsOnCheckin}</p>
            <p><strong>Start:</strong> {new Date(event.startAt).toLocaleString()}</p>
          </Link>
        ))}
      </div>
      {events.length === 0 && <p>No events found</p>}
    </div>
  );
}

export default Events;

