import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Home() {
  const { user, logout } = useAuth();

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>OnlyFests</h1>
        <div>
          <span>Welcome, {user?.name}!</span>
          {user?.role === 'admin' && <Link to="/admin" style={{ marginLeft: '15px' }}>Admin</Link>}
          <Link to="/profile" style={{ marginLeft: '15px' }}>Profile</Link>
          <button onClick={logout} style={{ marginLeft: '15px' }}>Logout</button>
        </div>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
        <Link to="/events" style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px', textDecoration: 'none', color: 'inherit' }}>
          <h2>Events</h2>
          <p>Browse and discover events</p>
        </Link>
        <Link to="/scan" style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px', textDecoration: 'none', color: 'inherit' }}>
          <h2>Scan QR</h2>
          <p>Check in to events</p>
        </Link>
        <Link to="/leaderboard" style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px', textDecoration: 'none', color: 'inherit' }}>
          <h2>Leaderboard</h2>
          <p>View rankings</p>
        </Link>
      </div>

      <div style={{ marginTop: '30px', padding: '20px', background: '#f5f5f5', borderRadius: '8px' }}>
        <h3>Your Stats</h3>
        <p>Points: {user?.points || 0}</p>
        <p>Badges: {user?.badges?.length || 0}</p>
      </div>
    </div>
  );
}

export default Home;

