import React, { useState } from 'react';
import { mediaAPI } from '../../services/api';
import './EditModal.css';

function EditModal({ media, onClose, onUpdate }) {
  const [formData, setFormData] = useState({
    title: media.title,
    description: media.description || '',
    mediaType: media.mediaType || '',
    url: media.url,
  });
  const [uploadMode, setUploadMode] = useState(
    media.url?.includes('/uploads/') ? 'upload' : 'url'
  );
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === 'mediaType' && !['image', 'audio'].includes(value)) {
      setUploadMode('url');
      setSelectedFile(null);
    }
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0] || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const shouldUpload =
        ['image', 'audio'].includes(formData.mediaType) &&
        uploadMode === 'upload' &&
        selectedFile;

      await mediaAPI.update(
        media.id,
        {
          ...formData,
          url: shouldUpload ? '' : formData.url,
        },
        shouldUpload ? selectedFile : null
      );
      onUpdate();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update media');
    } finally {
      setLoading(false);
    }
  };

  const supportsUpload = ['image', 'audio'].includes(formData.mediaType);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Media</h2>
          <button className="close-btn" onClick={onClose}>
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="edit-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="edit-title">Title</label>
              <input
                type="text"
                id="edit-title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="edit-type">Media Type</label>
              <select
                id="edit-type"
                name="mediaType"
                value={formData.mediaType}
                onChange={handleChange}
              >
                <option value="">Select type</option>
                <option value="video">Video</option>
                <option value="image">Image</option>
                <option value="audio">Audio</option>
                <option value="document">Document</option>
              </select>
            </div>
          </div>

          <div className="form-group full-width">
            <label htmlFor="edit-description">Description</label>
            <textarea
              id="edit-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
            />
          </div>

          {supportsUpload && (
            <div className="form-group full-width">
              <label>Source</label>
              <div className="input-mode-toggle">
                <button
                  type="button"
                  className={uploadMode === 'url' ? 'mode-btn active' : 'mode-btn'}
                  onClick={() => setUploadMode('url')}
                >
                  External URL
                </button>
                <button
                  type="button"
                  className={uploadMode === 'upload' ? 'mode-btn active' : 'mode-btn'}
                  onClick={() => setUploadMode('upload')}
                >
                  Upload File
                </button>
              </div>
            </div>
          )}

          {supportsUpload && uploadMode === 'upload' ? (
            <div className="form-group full-width">
              <label htmlFor="edit-file">
                {formData.mediaType === 'image' ? 'Replace Image' : 'Replace Audio'}
              </label>
              <input
                type="file"
                id="edit-file"
                name="file"
                accept={formData.mediaType === 'image' ? 'image/*' : 'audio/*'}
                onChange={handleFileChange}
                required={!media.url?.includes('/uploads/')}
              />
              <p className="field-hint">
                {selectedFile
                  ? selectedFile.name
                  : 'Choose a new file to replace the current media.'}
              </p>
            </div>
          ) : (
            <div className="form-group full-width">
              <label htmlFor="edit-url">URL</label>
              <input
                type="url"
                id="edit-url"
                name="url"
                value={formData.url}
                onChange={handleChange}
                required
              />
            </div>
          )}

          {error && <div className="error-message">{error}</div>}

          <div className="modal-footer">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditModal;
