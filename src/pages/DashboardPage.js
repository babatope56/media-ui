import React, { useState } from 'react';
import Header from '../components/layout/Header';
import MediaForm from '../components/media/MediaForm';
import MediaList from '../components/media/MediaList';
import './DashboardPage.css';

function DashboardPage({ user, onLogout }) {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleMediaCreated = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="dashboard-page">
      <Header user={user} onLogout={onLogout} />
      <main className="dashboard-main">
        <section className="create-section">
          <MediaForm onMediaCreated={handleMediaCreated} />
        </section>
        <section className="list-section">
          <MediaList key={refreshKey} onMediaUpdated={handleMediaCreated} />
        </section>
      </main>
    </div>
  );
}

export default DashboardPage;

