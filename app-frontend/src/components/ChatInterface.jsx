import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Sparkles, BookOpen, Code2, Lightbulb, Globe, FlaskConical, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';
import './chat.css';

const suggestions = [
  { icon: Lightbulb, label: "Quantum Computing",    prompt: "Quantum Computing for beginners",          color: "#f59e0b" },
  { icon: Code2,     label: "Python Basics",         prompt: "Python Programming from scratch",          color: "#3b82f6" },
  { icon: BookOpen,  label: "Machine Learning",      prompt: "Machine Learning fundamentals",            color: "#8b5cf6" },
  { icon: Globe,     label: "Web Development",       prompt: "Full Stack Web Development with React",    color: "#10b981" },
  { icon: FlaskConical, label: "Data Science",       prompt: "Data Science with Python and Pandas",      color: "#ef4444" },
  { icon: Sparkles,  label: "Generative AI",         prompt: "Generative AI and Large Language Models",  color: "#ec4899" },
];

export default function ChatInterface() {
  const [prompt, setPrompt]               = useState('');
  const [isFocused, setIsFocused]         = useState(false);
  const [isGenerating, setIsGenerating]   = useState(false);
  const [errorMsg, setErrorMsg]           = useState('');
  const textareaRef                       = useRef(null);
  const { user, logout }                  = useAuth();
  const navigate                          = useNavigate();

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [prompt]);

  const timeOfDay = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setErrorMsg('');
    try {
      const { data } = await api.post('/courses/generate', { topic: prompt.trim() });
      navigate(`/course/${data.course._id}`);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to generate course. Please try again.');
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  return (
    <div style={{
      fontFamily: "'Inter', 'DM Sans', 'Segoe UI', sans-serif",
      minHeight: '100vh',
      background: '#fafaf8',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Top Nav */}
      <header style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '1rem 2rem',
        borderBottom: '1px solid #efefed',
        background: '#fff',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '32px', height: '32px',
            background: 'linear-gradient(135deg, #10b981, #059669)',
            borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '16px',
          }}>🎓</div>
          <span style={{ fontWeight: '700', fontSize: '15px', color: '#1a1a1a' }}>CourseAI</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '13px', color: '#6b7280' }}>
            Hi, <strong style={{ color: '#1a1a1a' }}>{user?.displayName || user?.name}</strong>
          </span>
          <button
            id="nav-dashboard-btn"
            onClick={() => navigate('/dashboard')}
            title="My Courses"
            style={{
              background: '#f3f4f6', border: 'none', borderRadius: '8px',
              padding: '7px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
              fontSize: '13px', fontWeight: '500', color: '#374151',
            }}
          >
            <LayoutDashboard size={15} /> My Courses
          </button>
          <button
            id="nav-logout-btn"
            onClick={() => { logout(); navigate('/login'); }}
            title="Logout"
            style={{
              background: 'none', border: '1px solid #e5e7eb', borderRadius: '8px',
              padding: '7px 10px', cursor: 'pointer', color: '#6b7280',
            }}
          >
            <LogOut size={15} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '2rem 1rem',
      }}>
        <div style={{ width: '100%', maxWidth: '680px' }}>
          {/* Greeting */}
          <div style={{ marginBottom: '2.5rem' }}>
            <p style={{
              fontSize: '13px', fontWeight: '600', color: '#9ca3af',
              letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px',
            }}>
              {timeOfDay()}
            </p>
            <h1 style={{
              fontFamily: "'Georgia', 'DM Serif Display', serif",
              fontSize: 'clamp(30px, 5vw, 42px)',
              fontWeight: '400', color: '#1a1a1a',
              lineHeight: 1.2, margin: 0,
            }}>
              What would you<br />like to learn today?
            </h1>
          </div>

          {/* Error message */}
          {errorMsg && (
            <div style={{
              background: '#fef2f2', border: '1px solid #fecaca',
              color: '#dc2626', borderRadius: '12px',
              padding: '12px 16px', fontSize: '14px', marginBottom: '1.25rem',
            }}>
              {errorMsg}
            </div>
          )}

          {/* Generating overlay message */}
          {isGenerating && (
            <div style={{
              background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)',
              border: '1px solid #6ee7b7',
              borderRadius: '16px', padding: '16px 20px',
              marginBottom: '1.5rem',
              display: 'flex', alignItems: 'center', gap: '12px',
            }}>
              <div style={{
                width: '20px', height: '20px', border: '2px solid #10b981',
                borderTopColor: 'transparent', borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
              }} />
              <div>
                <p style={{ margin: 0, fontWeight: '600', color: '#065f46', fontSize: '14px' }}>
                  Generating your course…
                </p>
                <p style={{ margin: 0, color: '#059669', fontSize: '12px', marginTop: '2px' }}>
                  Gemini AI is building modules and lessons. This takes 10–30 seconds.
                </p>
              </div>
            </div>
          )}

          {/* Prompt Box */}
          <div className={`prompt-box ${isFocused ? 'focused' : ''}`} style={{ padding: '14px 16px', marginBottom: '1.5rem' }}>
            <textarea
              id="course-topic-input"
              ref={textareaRef}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={handleKeyDown}
              placeholder="Type a topic — e.g. 'Machine Learning', 'Ancient Rome', 'Guitar for Beginners'…"
              rows={1}
              disabled={isGenerating}
              style={{
                width: '100%', background: 'transparent', border: 'none', outline: 'none',
                resize: 'none', fontSize: '16px', color: '#1a1a1a',
                lineHeight: '1.6', fontFamily: 'inherit',
                minHeight: '28px', maxHeight: '200px', overflow: 'hidden',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: '12px', gap: '10px' }}>
              {prompt && !isGenerating && (
                <span style={{ fontSize: '12px', color: '#b0ada6' }}>↵ to generate</span>
              )}
              <button
                id="generate-course-btn"
                className={`send-btn ${prompt && !isGenerating ? 'active' : 'inactive'}`}
                onClick={handleGenerate}
                disabled={!prompt || isGenerating}
              >
                <Send size={16} color={prompt && !isGenerating ? '#fff' : '#aaa'} fill={prompt && !isGenerating ? '#fff' : 'none'} />
              </button>
            </div>
          </div>

          {/* Suggestion Grid */}
          <div>
            <p style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '12px' }}>
              Try one of these
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '10px' }}>
              {suggestions.map(({ icon: Icon, label, prompt: sPrompt, color }) => (
                <button
                  key={label}
                  className="suggestion-card"
                  onClick={() => setPrompt(sPrompt)}
                  disabled={isGenerating}
                >
                  <div style={{
                    width: '30px', height: '30px', borderRadius: '8px',
                    background: `${color}18`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon size={15} color={color} strokeWidth={2} />
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: '500', color: '#1a1a1a' }}>{label}</span>
                  <span style={{
                    fontSize: '12px', color: '#aaa8a2',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%',
                  }}>
                    {sPrompt.length > 36 ? sPrompt.slice(0, 36) + '…' : sPrompt}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <p style={{ textAlign: 'center', fontSize: '13px', color: '#9ca3af', marginTop: '2.5rem' }}>
            Powered by Google Gemini · Courses saved to your library
          </p>
        </div>
      </main>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}