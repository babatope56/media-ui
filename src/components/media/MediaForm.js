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
  const [comparisonFile, setComparisonFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [analysisTimestamp, setAnalysisTimestamp] = useState('0');
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analysisError, setAnalysisError] = useState('');
  const [comparisonLoading, setComparisonLoading] = useState(false);
  const [comparisonResult, setComparisonResult] = useState(null);
  const [comparisonError, setComparisonError] = useState('');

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

    if (name === 'mediaType' && value !== 'audio') {
      setComparisonFile(null);
      setAnalysisResult(null);
      setAnalysisError('');
      setComparisonResult(null);
      setComparisonError('');
    }
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0] || null);
    setAnalysisResult(null);
    setAnalysisError('');
    setComparisonResult(null);
    setComparisonError('');
  };

  const handleComparisonFileChange = (e) => {
    setComparisonFile(e.target.files[0] || null);
    setComparisonResult(null);
    setComparisonError('');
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
      setComparisonFile(null);
      setAnalysisTimestamp('0');
      setAnalysisResult(null);
      setAnalysisError('');
      setComparisonResult(null);
      setComparisonError('');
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
  const supportsAudioTools =
    formData.mediaType === 'audio' && uploadMode === 'upload' && selectedFile;

  const handleAnalyzeUpload = async () => {
    if (!selectedFile) {
      setAnalysisError('Choose an audio file first.');
      return;
    }

    setAnalysisLoading(true);
    setAnalysisError('');

    try {
      const response = await mediaAPI.analyzeUpload(
        selectedFile,
        Number(analysisTimestamp || 0)
      );
      setAnalysisResult(response.data);
    } catch (err) {
      setAnalysisResult(null);
      setAnalysisError(
        err.response?.data?.message ||
          err.response?.data ||
          'Unable to analyze the uploaded audio.'
      );
    } finally {
      setAnalysisLoading(false);
    }
  };

  const handleCompareUploads = async () => {
    if (!selectedFile || !comparisonFile) {
      setComparisonError('Choose both audio files before comparing.');
      return;
    }

    setComparisonLoading(true);
    setComparisonError('');

    try {
      const response = await mediaAPI.compareUploads(selectedFile, comparisonFile);
      setComparisonResult(response.data);
    } catch (err) {
      setComparisonResult(null);
      setComparisonError(
        err.response?.data?.message ||
          err.response?.data ||
          'Unable to compare the selected audio files.'
      );
    } finally {
      setComparisonLoading(false);
    }
  };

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

        {supportsAudioTools && (
          <div className="audio-tools-panel">
            <div className="audio-tools-header">
              <h3>Pre-Save Audio Tools</h3>
              <p>Analyze this upload before adding it to your library.</p>
            </div>

            <div className="audio-tool-card">
              <div className="audio-tool-copy">
                <strong>Analyze at a timestamp</strong>
                <span>Checks the chord detected at a specific point in the audio.</span>
              </div>
              <div className="audio-tool-controls">
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={analysisTimestamp}
                  onChange={(e) => setAnalysisTimestamp(e.target.value)}
                  className="audio-tool-input"
                  placeholder="Timestamp in seconds"
                />
                <button
                  type="button"
                  className="btn btn-secondary-action"
                  onClick={handleAnalyzeUpload}
                  disabled={analysisLoading}
                >
                  {analysisLoading ? 'Analyzing...' : 'Analyze Upload'}
                </button>
              </div>

              {analysisError && <div className="message error">{analysisError}</div>}

              {analysisResult && (
                <div className="audio-tool-result">
                  <p>{analysisResult.analysisMessage}</p>
                  <div className="audio-tool-tags">
                    <span>{analysisResult.durationSeconds}s window</span>
                    <span>{analysisResult.sampleRate} Hz</span>
                  </div>
                  {analysisResult.uniqueChords?.length > 0 && (
                    <p>Detected chords: {analysisResult.uniqueChords.join(', ')}</p>
                  )}
                </div>
              )}
            </div>

            <div className="audio-tool-card">
              <div className="audio-tool-copy">
                <strong>Compare two uploads</strong>
                <span>Checks whether another audio file shares chord content with this one.</span>
              </div>

              <div className="form-group full-width">
                <label htmlFor="comparison-file">Comparison Audio File</label>
                <input
                  type="file"
                  id="comparison-file"
                  name="comparison-file"
                  accept="audio/*"
                  onChange={handleComparisonFileChange}
                />
              </div>

              <button
                type="button"
                className="btn btn-secondary-action"
                onClick={handleCompareUploads}
                disabled={comparisonLoading}
              >
                {comparisonLoading ? 'Comparing...' : 'Compare Uploads'}
              </button>

              {comparisonError && <div className="message error">{comparisonError}</div>}

              {comparisonResult && (
                <div className="audio-tool-result">
                  <p>
                    {comparisonResult.hasMatch
                      ? `${comparisonResult.matchCount} shared chord(s) found.`
                      : 'No shared chords found between these uploads.'}
                  </p>
                  <div className="audio-tool-tags">
                    <span>{comparisonResult.sourceTitle}</span>
                    <span>{comparisonResult.comparedTitle}</span>
                  </div>
                  <p>
                    Matching chords:{' '}
                    {comparisonResult.matchingChords?.length > 0
                      ? comparisonResult.matchingChords.join(', ')
                      : 'None'}
                  </p>
                </div>
              )}
            </div>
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
