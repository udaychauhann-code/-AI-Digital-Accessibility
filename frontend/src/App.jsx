import { useState, useEffect } from "react";
import "./App.css";

function App() {
  // EXISTING STATES
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [description, setDescription] = useState("");
  const [extractedText, setExtractedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // NARRATOR STATES
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState("");
  const [speechRate, setSpeechRate] = useState(1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // LOAD AVAILABLE VOICES
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices =
        window.speechSynthesis.getVoices();

      setVoices(availableVoices);

      if (availableVoices.length > 0) {
        setSelectedVoice((current) => {
          if (
            current &&
            availableVoices.some((voice) => voice.name === current)
          ) {
            return current;
          }

          return availableVoices[0].name;
        });
      }
    };

    loadVoices();

    window.speechSynthesis.addEventListener(
      "voiceschanged",
      loadVoices
    );

    return () => {
      window.speechSynthesis.removeEventListener(
        "voiceschanged",
        loadVoices
      );

      window.speechSynthesis.cancel();
    };
  }, []);

  // HANDLE IMAGE UPLOAD
  const handleFile = (e) => {
    const selected = e.target.files[0];

    if (!selected) return;

    if (!selected.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    window.speechSynthesis.cancel();

    setIsSpeaking(false);
    setIsPaused(false);

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setDescription("");
    setExtractedText("");
    setError("");
  };

  // PROCESS IMAGE
  const processImage = async (endpoint) => {
    if (!file) {
      setError("Please upload an image first.");
      return;
    }

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(
        `https://accessai-backend-agg1.onrender.com/${endpoint}`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error(
          "Something went wrong while processing."
        );
      }

      const data = await response.json();

      if (endpoint === "describe-image") {
        setDescription(data.description);
      } else {
        setExtractedText(data.extracted_text);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // TEXT-TO-SPEECH NARRATOR
  const speakText = (text) => {
    if (!text || !text.trim()) {
      setError("No text available to read.");
      return;
    }

    if (!("speechSynthesis" in window)) {
      setError("Text-to-speech is not supported by this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    setIsSpeaking(false);
    setIsPaused(false);

    const speech = new SpeechSynthesisUtterance(text);

    // SELECTED VOICE
    const voice = voices.find(
      (v) => v.name === selectedVoice
    );

    if (voice) {
      speech.voice = voice;
    }

    // NARRATOR SETTINGS
    speech.rate = speechRate;
    speech.pitch = 1;
    speech.volume = 1;

    // SPEECH EVENTS
    speech.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };

    speech.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    speech.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(speech);
  };

  // PAUSE / RESUME NARRATION
  const pauseSpeech = () => {
    if (!window.speechSynthesis.speaking) return;

    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  // STOP NARRATION
  const stopSpeech = () => {
    window.speechSynthesis.cancel();

    setIsSpeaking(false);
    setIsPaused(false);
  };

  // MAIN DASHBOARD
  return (
    <div className="app">

      {/* NAVBAR */}

      <nav className="navbar glass">

        <div className="logo">
          <span className="logo-icon">A</span>
          AccessAI<span className="dot">.</span>
        </div>

        <div className="nav-label">
          AI FOR DIGITAL ACCESSIBILITY
        </div>

      </nav>

      <main className="container">

        {/* HERO SECTION */}

        <section className="hero">

          <p className="eyebrow">
            ACCESSIBILITY REIMAGINED
          </p>

          <h1>
            Technology should be
            <br />
            <span>accessible to everyone.</span>
          </h1>

          <p className="hero-description">
            Making digital content more accessible through
            artificial intelligence.
          </p>

        </section>

        {/* IMAGE WORKSPACE */}

        <section className="workspace glass">

          <div className="section-heading">

            <div>
              <p className="eyebrow">
                YOUR WORKSPACE
              </p>

              <h2>Image Accessibility Studio</h2>
            </div>

            <span className="status">
              ● SYSTEM ACTIVE
            </span>

          </div>

          {/* IMAGE UPLOAD */}

          <div className="upload-area">

            <input
              type="file"
              accept="image/*"
              id="imageUpload"
              onChange={handleFile}
              hidden
            />

            <label
              htmlFor="imageUpload"
              className="upload-box"
            >

              {preview ? (

                <img
                  src={preview}
                  alt="Uploaded preview"
                  className="preview"
                />

              ) : (

                <>
                  <div className="upload-icon">↑</div>

                  <h3>Upload your image</h3>

                  <p>
                    Choose an image to make it more accessible.
                  </p>

                  <span className="upload-hint">
                    PNG · JPG · JPEG
                  </span>
                </>

              )}

            </label>

          </div>

          {/* ACTION BUTTONS */}

          <div className="action-buttons">

            <button
              className="primary-btn"
              onClick={() =>
                processImage("describe-image")
              }
              disabled={loading || !file}
            >
              ✦ Generate Description
            </button>

            <button
              className="secondary-btn"
              onClick={() =>
                processImage("extract-text")
              }
              disabled={loading || !file}
            >
              Extract Text (OCR)
            </button>

          </div>

          {loading && (
            <p className="loading" aria-live="polite">
              Processing your image...
            </p>
          )}

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

        </section>

        {/* RESULTS SECTION */}

        <section className="results">

          {/* AI IMAGE DESCRIPTION */}

          <div className="result-card glass">

            <span className="result-icon">
              ✦
            </span>

            <h3>AI Image Description</h3>

            <p aria-live="polite">
              {description ||
                "Your AI-generated image description will appear here."}
            </p>

            {description && (

              <button
                className="primary-btn"
                onClick={() => speakText(description)}
              >
                ▶ Listen to Description
              </button>

            )}

          </div>

          {/* EXTRACTED TEXT */}

          <div className="result-card glass">

            <span className="result-icon">
              Aa
            </span>

            <h3>Extracted Text</h3>

            <p aria-live="polite">
              {extractedText ||
                "Text detected inside your image will appear here."}
            </p>

            {extractedText && (

              <button
                className="primary-btn"
                onClick={() => speakText(extractedText)}
              >
                ▶ Listen to Text
              </button>

            )}

          </div>

        </section>

        {/* NARRATOR SETTINGS */}

        <section className="voice-settings glass">

          <div className="voice-header">

            <p className="eyebrow">
              PERSONALISE YOUR EXPERIENCE
            </p>

            <h2>Narrator Settings</h2>

            <p>
              Customise how AccessAI reads your content.
            </p>

          </div>

          {/* VOICE SELECTION */}

          <div className="voice-option">

            <label htmlFor="voiceSelect">
              Choose Narrator
            </label>

            <select
              id="voiceSelect"
              value={selectedVoice}
              onChange={(e) =>
                setSelectedVoice(e.target.value)
              }
            >

              {voices.length === 0 && (
                <option value="">
                  Loading voices...
                </option>
              )}

              {voices.map((voice) => (

                <option
                  key={`${voice.name}-${voice.lang}`}
                  value={voice.name}
                >
                  {voice.name} ({voice.lang})
                </option>

              ))}

            </select>

          </div>

          {/* SPEED SELECTION */}

          <div className="voice-option">

            <label htmlFor="speechSpeed">
              Narration Speed
            </label>

            <select
              id="speechSpeed"
              value={speechRate}
              onChange={(e) =>
                setSpeechRate(Number(e.target.value))
              }
            >

              <option value="0.75">Slow</option>
              <option value="1">Normal</option>
              <option value="1.25">Fast</option>

            </select>

          </div>

          {/* NARRATION CONTROLS */}

          <div className="narrator-controls">

            {isSpeaking && (

              <button
                className="secondary-btn"
                onClick={pauseSpeech}
              >
                {isPaused ? "▶ Resume" : "Ⅱ Pause"}
              </button>

            )}

            {isSpeaking && (

              <button
                className="secondary-btn"
                onClick={stopSpeech}
              >
                ■ Stop
              </button>

            )}

            <span
              className="narrator-status"
              aria-live="polite"
            >
              {isSpeaking
                ? isPaused
                  ? "Narration paused"
                  : "Narrator is speaking..."
                : "Narrator ready"}
            </span>

          </div>

        </section>

      </main>

      {/* FOOTER */}

      <footer>
        ACCESSAI © 2026 · MAKING THE DIGITAL WORLD INCLUSIVE
      </footer>

    </div>
  );
}

export default App;