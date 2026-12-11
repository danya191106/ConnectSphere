import React from 'react';

function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user'));

  return (
    <div className="container mt-5">
      <h2>Welcome, {user?.username || 'User'}!</h2>
      <p>This is your dashboard. Soon we will add video calling here.</p>
    </div>
  );
}

export default Dashboard;