import React, { useState } from 'react';
import { mediaAPI } from '../../services/api';
import './MediaForm.css';

function MediaForm({ onMediaCreated }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    mediaType: '',
    url: '',
  });
  const [uploadMode, setUploadMode] = useState('url');
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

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
    setMessage('');

    try {
      const shouldUpload =
        ['image', 'audio'].includes(formData.mediaType) && uploadMode === 'upload';
      const payload = {
        ...formData,
        url: shouldUpload ? '' : formData.url,
      };

      await mediaAPI.create(payload, shouldUpload ? selectedFile : null);
      setMessage('Media created successfully!');
      setMessageType('success');
      setFormData({
        title: '',
        description: '',
        mediaType: '',
        url: '',
      });
      setUploadMode('url');
      setSelectedFile(null);
      onMediaCreated();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to create media');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const supportsUpload = ['image', 'audio'].includes(formData.mediaType);

  return (
    <div className="media-form-container">
      <h2>Add New Media</h2>
      <form onSubmit={handleSubmit} className="media-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter media title"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="mediaType">Media Type</label>
            <select
              id="mediaType"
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
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter media description"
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
            <label htmlFor="file">
              {formData.mediaType === 'image' ? 'Image File *' : 'Audio File *'}
            </label>
            <input
              type="file"
              id="file"
              name="file"
              accept={formData.mediaType === 'image' ? 'image/*' : 'audio/*'}
              onChange={handleFileChange}
              required
            />
            <p className="field-hint">
              Files are stored locally by the backend and linked automatically.
            </p>
          </div>
        ) : (
          <div className="form-group full-width">
            <label htmlFor="url">URL *</label>
            <input
              type="url"
              id="url"
              name="url"
              value={formData.url}
              onChange={handleChange}
              placeholder="https://example.com/media"
              required
            />
          </div>
        )}

        {message && (
          <div className={`message ${messageType}`}>{message}</div>
        )}

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating...' : 'Add Media'}
        </button>
      </form>
    </div>
  );
}

export default MediaForm;
