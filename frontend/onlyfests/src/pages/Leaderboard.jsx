import { useState, useEffect } from 'react';
import { getSocket } from '../utils/socket';
import api from '../utils/api';

function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
    
    const socket = getSocket();
    socket.emit('join', { rooms: ['leaderboard'] });
    
    socket.on('leaderboard_update', (data) => {
      setLeaderboard(data);
    });

    return () => {
      socket.off('leaderboard_update');
    };
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await api.get('/leaderboard');
      setLeaderboard(res.data);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading leaderboard...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>Leaderboard</h1>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#f5f5f5' }}>
            <th style={{ padding: '10px', textAlign: 'left' }}>Rank</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Name</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>College</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Points</th>
          </tr>
        </thead>
        <tbody>
          {leaderboard.map((entry, index) => (
            <tr key={entry.userId} style={{ borderBottom: '1px solid #ddd' }}>
              <td style={{ padding: '10px' }}>{entry.rank || index + 1}</td>
              <td style={{ padding: '10px' }}>{entry.name}</td>
              <td style={{ padding: '10px' }}>{entry.college || '-'}</td>
              <td style={{ padding: '10px' }}>{entry.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {leaderboard.length === 0 && <p>No entries yet</p>}
    </div>
  );
}

export default Leaderboard;

