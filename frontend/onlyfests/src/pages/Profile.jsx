import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

function Profile() {
  const { user, updateUser } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchMatches = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await api.get(`/matches/${user.id}`);
      setMatches(res.data);
    } catch (error) {
      console.error('Failed to fetch matches:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, [user]);

  if (!user) return <div>Loading...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>Profile</h1>
      <div style={{ marginBottom: '30px' }}>
        <h2>{user.name}</h2>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>College:</strong> {user.college || 'Not set'}</p>
        <p><strong>Interests:</strong> {user.interests?.join(', ') || 'None'}</p>
        <p><strong>Points:</strong> {user.points || 0}</p>
        <p><strong>Role:</strong> {user.role}</p>
      </div>

      <div>
        <h2>Matches</h2>
        {loading ? (
          <p>Loading matches...</p>
        ) : matches.length > 0 ? (
          <div>
            {matches.map(match => (
              <div key={match._id} style={{ padding: '15px', border: '1px solid #ccc', marginBottom: '10px', borderRadius: '8px' }}>
                <h3>{match.matchedWith?.name}</h3>
                <p><strong>Score:</strong> {match.score}</p>
                <p><strong>Reason:</strong> {match.reason}</p>
                <p><strong>Icebreaker:</strong> {match.icebreaker}</p>
              </div>
            ))}
          </div>
        ) : (
          <p>No matches yet. Check in to events to get matched!</p>
        )}
      </div>
    </div>
  );
}

export default Profile;

