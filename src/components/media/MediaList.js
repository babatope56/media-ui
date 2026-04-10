import React, { useState, useEffect } from 'react';
import { mediaAPI } from '../../services/api';
import MediaCard from './MediaCard';
import './MediaList.css';

function MediaList({ onMediaUpdated }) {
  const [mediaList, setMediaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadMedia();
  }, []);

  const loadMedia = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await mediaAPI.getAll();
      setMediaList(response.data);
    } catch (err) {
      setError('Failed to load media');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this media?')) {
      try {
        await mediaAPI.delete(id);
        setMediaList(mediaList.filter((item) => item.id !== id));
        onMediaUpdated();
      } catch (err) {
        setError('Failed to delete media');
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading media...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  if (mediaList.length === 0) {
    return (
      <div className="no-media">
        <p>📭 No media items yet. Create one to get started!</p>
      </div>
    );
  }

  return (
    <div className="media-list-container">
      <h2>Your Media Library</h2>
      <div className="media-grid">
        {mediaList.map((media) => (
          <MediaCard
            key={media.id}
            media={media}
            mediaList={mediaList}
            onDelete={handleDelete}
            onUpdate={onMediaUpdated}
          />
        ))}
      </div>
    </div>
  );
}

export default MediaList;
