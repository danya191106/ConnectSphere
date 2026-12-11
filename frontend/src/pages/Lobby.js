import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Lobby() {
  const [roomId, setRoomId] = useState('');
  const navigate = useNavigate();

  const handleJoin = (e) => {
    e.preventDefault();
    if (roomId.trim() !== '') navigate(`/room/${roomId}`);
  };

  const createRoom = () => {
    const newRoomId = Math.random().toString(36).substring(2, 8);
    navigate(`/room/${newRoomId}`);
  };

  return (
    <div className="container d-flex flex-column align-items-center justify-content-center" style={{ minHeight: '80vh' }}>
      <div className="auth-card text-center" style={{ maxWidth: '500px' }}>
        <h3 className="mb-3">Welcome to ConnectSphere</h3>
        <p className="text-light mb-5" style={{ opacity: 0.8 }}>Start a meeting or join an existing one.</p>
        
        <button 
          className="btn btn-primary w-100 mb-4 py-3 fs-5" 
          onClick={createRoom}
        >
          + Create New Room
        </button>

        <div className="d-flex align-items-center mb-4">
          <hr className="flex-grow-1 border-secondary" />
          <span className="px-3 text-secondary">OR</span>
          <hr className="flex-grow-1 border-secondary" />
        </div>

        <form onSubmit={handleJoin} className="d-flex gap-2">
          <input 
            type="text" 
            className="form-control" 
            placeholder="Enter Room ID" 
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
          />
          <button type="submit" className="btn btn-primary px-4" placeholder="Enter Room ID">Join</button>
        </form>
      </div>
    </div>
  );
}

export default Lobby;