import React, { useState } from 'react';
import { mediaAPI } from '../../services/api';
import EditModal from './EditModal';
import MidiKeyboardPreview from './MidiKeyboardPreview';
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

function MediaCard({ media, mediaList, onDelete, onUpdate }) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [analysisError, setAnalysisError] = useState('');
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [compareTargetId, setCompareTargetId] = useState('');
  const [comparison, setComparison] = useState(null);
  const [comparisonError, setComparisonError] = useState('');
  const [comparisonLoading, setComparisonLoading] = useState(false);
  const [midiLoading, setMidiLoading] = useState(false);
  const [midiError, setMidiError] = useState('');
  const [showMidiPreview, setShowMidiPreview] = useState(false);
  const [libraryMidiTargetId, setLibraryMidiTargetId] = useState(null);
  const [matches, setMatches] = useState([]);
  const [matchesError, setMatchesError] = useState('');
  const [matchesLoading, setMatchesLoading] = useState(false);

  const isAudio = media.mediaType === 'audio';
  const isUploadedAudio = isAudio && media.url?.includes('/uploads/');
  const comparableAudioOptions = (mediaList || []).filter(
    (item) =>
      item.id !== media.id &&
      item.mediaType === 'audio' &&
      item.url?.includes('/uploads/')
  );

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

  const handleAnalyze = async () => {
    setAnalysisLoading(true);
    setAnalysisError('');

    try {
      const response = await mediaAPI.analyze(media.id);
      setAnalysis(response.data);
    } catch (error) {
      setAnalysis(null);
      setAnalysisError(
        error.response?.data?.message ||
          error.response?.data ||
          'Failed to analyze audio'
      );
    } finally {
      setAnalysisLoading(false);
    }
  };

  const handleCompare = async () => {
    if (!compareTargetId) {
      setComparison(null);
      setComparisonError('Choose another uploaded audio item to compare.');
      return;
    }

    setComparisonLoading(true);
    setComparisonError('');
    setMidiError('');

    try {
      const response = await mediaAPI.compare(media.id, compareTargetId);
      setComparison(response.data);
      setShowMidiPreview(false);
    } catch (error) {
      setComparison(null);
      setComparisonError(
        error.response?.data?.message ||
          error.response?.data ||
          'Failed to compare audio items'
      );
    } finally {
      setComparisonLoading(false);
    }
  };

  const downloadMidiFile = async (comparedId) => {
    const response = await mediaAPI.downloadPianoMidi(media.id, comparedId);
    const blob = new Blob([response.data], {
      type: response.headers['content-type'] || 'audio/midi',
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `matching-chords-${media.id}-vs-${comparedId}.mid`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const handleDownloadMidi = async (comparedId = comparison?.comparedMediaId) => {
    if (!comparedId) {
      setMidiError('Compare this track with another uploaded audio item first.');
      return;
    }

    setMidiLoading(true);
    setMidiError('');
    setLibraryMidiTargetId(comparedId);

    try {
      await downloadMidiFile(comparedId);
    } catch (error) {
      setMidiError(
        error.response?.data?.message ||
          error.response?.data ||
          'Failed to generate piano MIDI'
      );
    } finally {
      setMidiLoading(false);
    }
  };

  const handleFindMatches = async () => {
    setMatchesLoading(true);
    setMatchesError('');

    try {
      const response = await mediaAPI.findMatches(media.id);
      setMatches(response.data || []);
    } catch (error) {
      setMatches([]);
      setMatchesError(
        error.response?.data?.message ||
          error.response?.data ||
          'Failed to scan the media library'
      );
    } finally {
      setMatchesLoading(false);
    }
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
          {isAudio && isSafeUrl(media.url) && (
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

          {isAudio && (
            <div className="audio-analysis-section">
              <div className="audio-analysis-header">
                <h4>Audio Analysis</h4>
                <button
                  onClick={handleAnalyze}
                  className="btn btn-analyze"
                  disabled={!isUploadedAudio || analysisLoading}
                  type="button"
                >
                  {analysisLoading ? 'Analyzing...' : 'Analyze Audio'}
                </button>
              </div>

              {!isUploadedAudio && (
                <p className="audio-analysis-hint">
                  Analysis is available for audio files uploaded to this app.
                </p>
              )}

              {analysisError && (
                <div className="audio-analysis-error">{analysisError}</div>
              )}

              {analysis && (
                <div className="audio-analysis-results">
                  <p className="audio-analysis-message">
                    {analysis.analysisMessage}
                  </p>
                  <div className="audio-analysis-meta">
                    <span>{analysis.durationSeconds}s</span>
                    <span>{analysis.sampleRate} Hz</span>
                  </div>
                  {analysis.uniqueChords?.length > 0 && (
                    <div className="audio-analysis-block">
                      <strong>Unique chords</strong>
                      <p>{analysis.uniqueChords.join(', ')}</p>
                    </div>
                  )}
                  {analysis.chordProgression?.length > 0 && (
                    <div className="audio-analysis-block">
                      <strong>Progression</strong>
                      <ul className="audio-analysis-list">
                        {analysis.chordProgression.map((event, index) => (
                          <li key={`${event.timestampSeconds}-${event.chord}-${index}`}>
                            {event.timestampSeconds}s: {event.chord}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {isUploadedAudio && (
                <div className="audio-analysis-tools">
                  <div className="audio-tool-block">
                    <div className="audio-tool-header">
                      <strong>Compare with another track</strong>
                    </div>
                    {comparableAudioOptions.length > 0 ? (
                      <>
                        <select
                          className="audio-tool-select"
                          value={compareTargetId}
                          onChange={(e) => setCompareTargetId(e.target.value)}
                        >
                          <option value="">Select audio to compare</option>
                          {comparableAudioOptions.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.title}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="btn btn-analyze"
                          onClick={handleCompare}
                          disabled={comparisonLoading}
                        >
                          {comparisonLoading ? 'Comparing...' : 'Compare Audio'}
                        </button>
                      </>
                    ) : (
                      <p className="audio-analysis-hint">
                        Add another uploaded audio item to compare chord matches.
                      </p>
                    )}

                    {comparisonError && (
                      <div className="audio-analysis-error">{comparisonError}</div>
                    )}

                    {comparison && (
                      <div className="audio-analysis-results">
                        <p className="audio-analysis-message">
                          {comparison.hasMatch
                            ? `${comparison.matchCount} shared chord(s) with ${comparison.comparedTitle}.`
                            : `No shared chords found with ${comparison.comparedTitle}.`}
                        </p>
                        <div className="audio-analysis-block">
                          <strong>Matching chords</strong>
                          <p>
                            {comparison.matchingChords?.length > 0
                              ? comparison.matchingChords.join(', ')
                              : 'No overlaps found.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="btn btn-midi"
                          onClick={handleDownloadMidi}
                          disabled={!comparison.hasMatch || midiLoading}
                        >
                          {midiLoading ? 'Preparing MIDI...' : 'Download Piano MIDI'}
                        </button>
                        {!comparison.hasMatch && (
                          <p className="audio-analysis-hint">
                            MIDI export is available when shared chords are found.
                          </p>
                        )}
                        {midiError && (
                          <div className="audio-analysis-error">{midiError}</div>
                        )}
                        {comparison.hasMatch && (
                          <>
                            <button
                              type="button"
                              className="btn btn-midi btn-midi-preview"
                              onClick={() =>
                                setShowMidiPreview((current) => !current)
                              }
                            >
                              {showMidiPreview
                                ? 'Hide Keyboard Preview'
                                : 'Show Keyboard Preview'}
                            </button>
                            {showMidiPreview && (
                              <MidiKeyboardPreview
                                sourceId={media.id}
                                comparedId={comparison.comparedMediaId}
                              />
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="audio-tool-block">
                    <div className="audio-tool-header">
                      <strong>Find matches in your library</strong>
                    </div>
                    <button
                      type="button"
                      className="btn btn-analyze"
                      onClick={handleFindMatches}
                      disabled={matchesLoading}
                    >
                      {matchesLoading ? 'Scanning...' : 'Find Matches'}
                    </button>

                    {matchesError && (
                      <div className="audio-analysis-error">{matchesError}</div>
                    )}

                    {!matchesLoading && matches.length > 0 && (
                      <div className="audio-analysis-results">
                        <div className="audio-analysis-block">
                          <strong>Library matches</strong>
                          <ul className="audio-analysis-list">
                            {matches.map((match, index) => (
                              <li
                                key={`${match.comparedMediaId || match.comparedTitle}-${index}`}
                              >
                                <div className="library-match-item">
                                  <span>
                                    {match.comparedTitle}: {match.matchCount} shared chord(s)
                                    {match.matchingChords?.length > 0
                                      ? ` (${match.matchingChords.join(', ')})`
                                      : ''}
                                  </span>
                                  {match.hasMatch && match.comparedMediaId && (
                                    <div className="library-match-actions">
                                      <button
                                        type="button"
                                        className="btn btn-midi"
                                        onClick={() => handleDownloadMidi(match.comparedMediaId)}
                                        disabled={midiLoading}
                                      >
                                        {midiLoading &&
                                        libraryMidiTargetId === match.comparedMediaId
                                          ? 'Preparing MIDI...'
                                          : 'Download Piano MIDI'}
                                      </button>
                                      <button
                                        type="button"
                                        className="btn btn-midi btn-midi-preview"
                                        onClick={() =>
                                          setLibraryMidiTargetId((current) =>
                                            current === match.comparedMediaId
                                              ? null
                                              : match.comparedMediaId
                                          )
                                        }
                                      >
                                        {libraryMidiTargetId === match.comparedMediaId
                                          ? 'Hide Keyboard Preview'
                                          : 'Show Keyboard Preview'}
                                      </button>
                                    </div>
                                  )}
                                  {libraryMidiTargetId === match.comparedMediaId && (
                                    <MidiKeyboardPreview
                                      sourceId={media.id}
                                      comparedId={match.comparedMediaId}
                                    />
                                  )}
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {!matchesLoading && matches.length === 0 && !matchesError && (
                      <p className="audio-analysis-hint">
                        Run a scan to look for similar uploaded audio in your library.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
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
