import React, { useEffect, useRef, useState } from 'react';
import { mediaAPI } from '../../services/api';
import './MidiKeyboardPreview.css';

const BLACK_NOTE_CLASSES = [1, 3, 6, 8, 10];
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function isBlackKey(midiNote) {
  return BLACK_NOTE_CLASSES.includes(midiNote % 12);
}

function getNoteLabel(midiNote) {
  const octave = Math.floor(midiNote / 12) - 1;
  return `${NOTE_NAMES[midiNote % 12]}${octave}`;
}

function readVarInt(view, offsetRef) {
  let value = 0;
  let byte = 0;

  do {
    byte = view.getUint8(offsetRef.current++);
    value = (value << 7) | (byte & 0x7f);
  } while (byte & 0x80);

  return value;
}

function parseMidi(arrayBuffer) {
  const view = new DataView(arrayBuffer);
  let offset = 0;

  const readString = (length) => {
    let value = '';
    for (let i = 0; i < length; i += 1) {
      value += String.fromCharCode(view.getUint8(offset++));
    }
    return value;
  };

  const readUint32 = () => {
    const value = view.getUint32(offset);
    offset += 4;
    return value;
  };

  const readUint16 = () => {
    const value = view.getUint16(offset);
    offset += 2;
    return value;
  };

  if (readString(4) !== 'MThd') {
    throw new Error('Invalid MIDI header');
  }

  const headerLength = readUint32();
  const format = readUint16();
  const trackCount = readUint16();
  const division = readUint16();
  offset += Math.max(0, headerLength - 6);

  if (format > 1 || division <= 0) {
    throw new Error('Unsupported MIDI format');
  }

  let tempoMicrosPerQuarter = 500000;
  const notes = [];

  for (let trackIndex = 0; trackIndex < trackCount; trackIndex += 1) {
    if (readString(4) !== 'MTrk') {
      throw new Error('Invalid MIDI track');
    }

    const trackLength = readUint32();
    const trackEnd = offset + trackLength;
    const activeNotes = new Map();
    let absoluteTicks = 0;
    let runningStatus = null;

    while (offset < trackEnd) {
      const offsetRef = { current: offset };
      const delta = readVarInt(view, offsetRef);
      offset = offsetRef.current;
      absoluteTicks += delta;

      let status = view.getUint8(offset++);
      if (status < 0x80) {
        offset -= 1;
        if (runningStatus == null) {
          throw new Error('Invalid running status in MIDI');
        }
        status = runningStatus;
      } else {
        runningStatus = status;
      }

      if (status === 0xff) {
        const metaType = view.getUint8(offset++);
        const metaOffsetRef = { current: offset };
        const metaLength = readVarInt(view, metaOffsetRef);
        offset = metaOffsetRef.current;

        if (metaType === 0x51 && metaLength === 3) {
          tempoMicrosPerQuarter =
            (view.getUint8(offset) << 16) |
            (view.getUint8(offset + 1) << 8) |
            view.getUint8(offset + 2);
        }

        offset += metaLength;
        continue;
      }

      if (status === 0xf0 || status === 0xf7) {
        const sysexOffsetRef = { current: offset };
        const sysexLength = readVarInt(view, sysexOffsetRef);
        offset = sysexOffsetRef.current + sysexLength;
        continue;
      }

      const command = status & 0xf0;
      const noteNumber = view.getUint8(offset++);

      if (command === 0xc0 || command === 0xd0) {
        continue;
      }

      const velocity = view.getUint8(offset++);
      const noteKey = `${status & 0x0f}:${noteNumber}`;

      if (command === 0x90 && velocity > 0) {
        activeNotes.set(noteKey, absoluteTicks);
      } else if (command === 0x80 || (command === 0x90 && velocity === 0)) {
        const startTick = activeNotes.get(noteKey);
        if (startTick != null) {
          const startSeconds =
            (startTick * tempoMicrosPerQuarter) / division / 1000000;
          const endSeconds =
            (absoluteTicks * tempoMicrosPerQuarter) / division / 1000000;
          notes.push({
            note: noteNumber,
            start: startSeconds,
            end: endSeconds,
          });
          activeNotes.delete(noteKey);
        }
      }
    }
  }

  notes.sort((a, b) => a.start - b.start || a.note - b.note);
  const duration = notes.reduce((max, note) => Math.max(max, note.end), 0);
  return { notes, duration };
}

function formatSeconds(value) {
  return `${value.toFixed(2)}s`;
}

function midiToFrequency(note) {
  return 440 * 2 ** ((note - 69) / 12);
}

function MidiKeyboardPreview({ sourceId, comparedId }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notes, setNotes] = useState([]);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const animationRef = useRef(null);
  const playbackRef = useRef({ startTs: 0, startTime: 0 });
  const audioContextRef = useRef(null);
  const scheduledNodesRef = useRef([]);

  const stopScheduledAudio = () => {
    scheduledNodesRef.current.forEach(({ oscillator, gain }) => {
      try {
        oscillator.stop();
      } catch {}
      try {
        oscillator.disconnect();
      } catch {}
      try {
        gain.disconnect();
      } catch {}
    });
    scheduledNodesRef.current = [];
  };

  const ensureAudioContext = async () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      throw new Error('This browser does not support Web Audio playback.');
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContextClass();
    }

    if (audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume();
    }

    return audioContextRef.current;
  };

  const scheduleAudioPlayback = async (startFrom) => {
    const context = await ensureAudioContext();
    stopScheduledAudio();

    const now = context.currentTime + 0.03;
    const playableNotes = notes.filter((note) => note.end > startFrom);

    playableNotes.forEach((note) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const noteStart = now + Math.max(0, note.start - startFrom);
      const noteEnd = now + Math.max(0.05, note.end - startFrom);

      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(midiToFrequency(note.note), noteStart);

      gain.gain.setValueAtTime(0.0001, noteStart);
      gain.gain.exponentialRampToValueAtTime(0.12, noteStart + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.08, Math.max(noteStart + 0.03, noteEnd - 0.05));
      gain.gain.exponentialRampToValueAtTime(0.0001, noteEnd);

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(noteStart);
      oscillator.stop(noteEnd + 0.02);

      scheduledNodesRef.current.push({ oscillator, gain });
    });
  };

  useEffect(() => {
    let cancelled = false;

    const loadMidi = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await mediaAPI.downloadPianoMidi(sourceId, comparedId);
        const arrayBuffer = await response.data.arrayBuffer();
        const parsed = parseMidi(arrayBuffer);

        if (!cancelled) {
          setNotes(parsed.notes);
          setDuration(parsed.duration);
        }
      } catch (err) {
        let message = 'Unable to load MIDI preview';

        if (err.response?.data instanceof Blob) {
          try {
            message = await err.response.data.text();
          } catch {
            message = 'Unable to load MIDI preview';
          }
        } else if (typeof err.response?.data === 'string') {
          message = err.response.data;
        }

        if (!cancelled) {
          setError(message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadMidi();

    return () => {
      cancelled = true;
    };
  }, [sourceId, comparedId]);

  useEffect(() => {
    return () => {
      stopScheduledAudio();
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    if (!isPlaying || duration <= 0) {
      stopScheduledAudio();
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return undefined;
    }

    const step = (timestamp) => {
      if (!playbackRef.current.startTs) {
        playbackRef.current.startTs = timestamp;
      }

      const elapsed = (timestamp - playbackRef.current.startTs) / 1000;
      const nextTime = Math.min(
        playbackRef.current.startTime + elapsed,
        duration
      );
      setCurrentTime(nextTime);

      if (nextTime >= duration) {
        setIsPlaying(false);
        playbackRef.current = { startTs: 0, startTime: 0 };
        stopScheduledAudio();
        return;
      }

      animationRef.current = requestAnimationFrame(step);
    };

    animationRef.current = requestAnimationFrame(step);

    return () => {
      stopScheduledAudio();
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [duration, isPlaying]);

  const togglePlayback = () => {
    if (duration <= 0) return;

    if (isPlaying) {
      setIsPlaying(false);
      stopScheduledAudio();
      playbackRef.current = {
        startTs: 0,
        startTime: currentTime,
      };
      return;
    }

    scheduleAudioPlayback(currentTime)
      .then(() => {
        playbackRef.current = {
          startTs: 0,
          startTime: currentTime,
        };
        setIsPlaying(true);
      })
      .catch((playbackError) => {
        setError(playbackError.message || 'Unable to start audio playback.');
      });
  };

  const handleSeek = (event) => {
    const nextTime = Number(event.target.value);
    setCurrentTime(nextTime);
    stopScheduledAudio();
    playbackRef.current = {
      startTs: 0,
      startTime: nextTime,
    };
  };

  const resetPlayback = () => {
    setIsPlaying(false);
    stopScheduledAudio();
    setCurrentTime(0);
    playbackRef.current = {
      startTs: 0,
      startTime: 0,
    };
  };

  if (loading) {
    return <div className="midi-preview-status">Loading keyboard preview...</div>;
  }

  if (error) {
    return <div className="midi-preview-status midi-preview-error">{error}</div>;
  }

  if (notes.length === 0) {
    return (
      <div className="midi-preview-status">
        No MIDI notes were found in this comparison.
      </div>
    );
  }

  const minNote = Math.max(
    36,
    Math.min(...notes.map((note) => note.note)) - 2
  );
  const maxNote = Math.min(
    84,
    Math.max(...notes.map((note) => note.note)) + 2
  );
  const keyboardRange = [];

  for (let note = minNote; note <= maxNote; note += 1) {
    keyboardRange.push(note);
  }

  const whiteKeys = keyboardRange.filter((note) => !isBlackKey(note));
  const activeNotes = new Set(
    notes
      .filter((note) => currentTime >= note.start && currentTime < note.end)
      .map((note) => note.note)
  );
  const upcomingChord = notes
    .filter((note) => note.start >= currentTime)
    .slice(0, 4)
    .map((note) => getNoteLabel(note.note));

  return (
    <div className="midi-preview">
      <div className="midi-preview-toolbar">
        <button
          type="button"
          className="btn btn-midi-control"
          onClick={togglePlayback}
        >
          {isPlaying ? 'Pause Keys' : 'Play Keys'}
        </button>
        <button
          type="button"
          className="btn btn-midi-control btn-midi-control-secondary"
          onClick={resetPlayback}
        >
          Reset
        </button>
        <span className="midi-preview-time">
          {formatSeconds(currentTime)} / {formatSeconds(duration)}
        </span>
      </div>

      <input
        type="range"
        min="0"
        max={duration}
        step="0.01"
        value={currentTime}
        onChange={handleSeek}
        className="midi-preview-scrubber"
      />

      <div className="midi-preview-summary">
        <span>{notes.length} note events</span>
        <span>
          {upcomingChord.length > 0
            ? `Next notes: ${upcomingChord.join(', ')}`
            : 'Sequence complete'}
        </span>
      </div>

      <div className="midi-keyboard">
        <div className="midi-keyboard-white">
          {whiteKeys.map((note) => (
            <div
              key={note}
              className={`midi-key midi-key-white ${
                activeNotes.has(note) ? 'active' : ''
              }`}
            >
              <span>{getNoteLabel(note)}</span>
            </div>
          ))}
        </div>
        <div className="midi-keyboard-black">
          {keyboardRange.map((note) => {
            if (!isBlackKey(note)) {
              return <div key={note} className="midi-key-gap" />;
            }

            return (
              <div
                key={note}
                className={`midi-key midi-key-black ${
                  activeNotes.has(note) ? 'active' : ''
                }`}
              >
                <span>{getNoteLabel(note)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default MidiKeyboardPreview;
