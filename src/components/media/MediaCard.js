import React, { useState } from 'react';
import EditModal from './EditModal';
import './MediaCard.css';

function isSafeUrl(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function MediaCard({ media, onDelete, onUpdate }) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleEdit = () => {
    setIsEditModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsEditModalOpen(false);
  };

  const handleUpdate = () => {
    setIsEditModalOpen(false);
    onUpdate();
  };

  return (
    <>
      <div className="media-card">
        <div className="media-card-header">
          <h3>{media.title}</h3>
          {media.mediaType && (
            <span className="media-badge">{media.mediaType}</span>
          )}
        </div>
        <div className="media-card-body">
          {media.mediaType === 'image' && isSafeUrl(media.url) && (
            <img src={media.url} alt={media.title} className="media-preview-image" />
          )}
          {media.mediaType === 'audio' && isSafeUrl(media.url) && (
            <audio controls className="media-preview-audio">
              <source src={media.url} />
              Your browser does not support audio playback.
            </audio>
          )}
          {media.description && (
            <p className="media-description">{media.description}</p>
          )}
          {isSafeUrl(media.url) ? (
            <a
              href={media.url}
              target="_blank"
              rel="noopener noreferrer"
              className="media-url"
            >
              📎 {media.url.length > 50 ? `${media.url.substring(0, 50)}...` : media.url}
            </a>
          ) : (
            <span className="media-url media-url-unsafe">📎 [invalid URL]</span>
          )}
        </div>
        <div className="media-card-footer">
          <button
            onClick={handleEdit}
            className="btn btn-edit"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(media.id)}
            className="btn btn-delete"
          >
            Delete
          </button>
        </div>
      </div>

      {isEditModalOpen && (
        <EditModal
          media={media}
          onClose={handleCloseModal}
          onUpdate={handleUpdate}
        />
      )}
    </>
  );
}

export default MediaCard;
