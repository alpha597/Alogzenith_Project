import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Book, Send, Sparkles, ChevronRight, ChevronLeft, Loader2, Home, LayoutDashboard } from 'lucide-react';
import api from '../api/api';
import LessonRenderer from './LessonRenderer';

const CoursePage = () => {
  const { courseId }                    = useParams();
  const navigate                        = useNavigate();

  const [course, setCourse]             = useState(null);
  const [activeModule, setActiveModule] = useState(0);
  const [activeLesson, setActiveLesson] = useState(0);
  const [lessonData, setLessonData]     = useState(null);
  const [loadingCourse, setLoadingCourse] = useState(true);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [aiQuery, setAiQuery]           = useState('');
  const [aiMessages, setAiMessages]     = useState([
    { role: 'ai', text: "Hello! I can help you understand this lesson. What's on your mind?" }
  ]);
  const [aiLoading, setAiLoading]       = useState(false);
  const [error, setError]               = useState('');

  // Load course structure
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const { data } = await api.get(`/courses/${courseId}`);
        setCourse(data.course);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load course.');
      } finally {
        setLoadingCourse(false);
      }
    };
    fetchCourse();
  }, [courseId]);

  // Load lesson content when module/lesson selection changes
  useEffect(() => {
    if (!course) return;
    const mod    = course.modules[activeModule];
    const lesson = mod?.lessons[activeLesson];
    if (!lesson) return;

    const fetchLesson = async () => {
      setLoadingLesson(true);
      setLessonData(null);
      try {
        const { data } = await api.get(`/courses/lesson/${lesson._id}`);
        setLessonData(data.lesson);
      } catch (err) {
        setError('Failed to load lesson content.');
      } finally {
        setLoadingLesson(false);
      }
    };
    fetchLesson();
  }, [course, activeModule, activeLesson]);

  const currentModule  = course?.modules[activeModule];
  const totalLessons   = currentModule?.lessons?.length || 0;
  const allLessons     = course?.modules.flatMap(m => m.lessons) || [];
  const currentGlobal  = course?.modules.slice(0, activeModule).reduce((a, m) => a + m.lessons.length, 0) + activeLesson;
  const totalAllLessons = allLessons.length;

  const goNext = () => {
    if (activeLesson < totalLessons - 1) {
      setActiveLesson(activeLesson + 1);
    } else if (activeModule < course.modules.length - 1) {
      setActiveModule(activeModule + 1);
      setActiveLesson(0);
    }
  };

  const goPrev = () => {
    if (activeLesson > 0) {
      setActiveLesson(activeLesson - 1);
    } else if (activeModule > 0) {
      const prevModule = course.modules[activeModule - 1];
      setActiveModule(activeModule - 1);
      setActiveLesson(prevModule.lessons.length - 1);
    }
  };

  const isFirst = activeModule === 0 && activeLesson === 0;
  const isLast  = activeModule === (course?.modules.length - 1) && activeLesson === (totalLessons - 1);

  // AI assistant (simple mock — replace with real Gemini call if desired)
  const handleAiSubmit = async (e) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;
    const userMsg = aiQuery.trim();
    setAiMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setAiQuery('');
    setAiLoading(true);
    try {
      // Call generate endpoint with context
      const context = lessonData ? lessonData.title : course?.title;
      const { data } = await api.post('/courses/generate', {
        topic: `In the context of "${context}", answer this briefly: ${userMsg}`
      });
      // We get a full course back — just use the first lesson's first paragraph
      const firstContent = data.course?.modules?.[0]?.lessons?.[0]?.content;
      const para = firstContent?.find(b => b.type === 'paragraph');
      setAiMessages(prev => [...prev, { role: 'ai', text: para?.text || 'Here is some information on that topic.' }]);
    } catch {
      setAiMessages(prev => [...prev, { role: 'ai', text: 'Sorry, I could not process that. Try again!' }]);
    } finally {
      setAiLoading(false);
    }
  };

  if (loadingCourse) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: '12px', color: '#64748b', fontFamily: 'Inter, sans-serif' }}>
        <Loader2 size={24} style={{ animation: 'spin 1s linear infinite' }} />
        <span>Loading course…</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#dc2626', marginBottom: '1rem' }}>{error}</p>
          <button onClick={() => navigate('/dashboard')} style={{ padding: '10px 20px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: "'Inter', 'Segoe UI', sans-serif", background: '#fff', color: '#0f172a' }}>

      {/* ── LEFT SIDEBAR: Module & Lesson list ─── */}
      <aside style={{
        width: '280px', minWidth: '240px',
        borderRight: '1px solid #e2e8f0',
        display: 'flex', flexDirection: 'column',
        background: '#f8fafc', overflowY: 'auto',
      }}>
        {/* Course title */}
        <div style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
            <button
              id="course-home-btn"
              onClick={() => navigate('/')}
              title="Home"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: '4px', borderRadius: '6px' }}
            >
              <Home size={16} />
            </button>
            <button
              id="course-dashboard-btn"
              onClick={() => navigate('/dashboard')}
              title="My Courses"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: '4px', borderRadius: '6px' }}
            >
              <LayoutDashboard size={16} />
            </button>
          </div>
          <h2 style={{ fontWeight: '700', fontSize: '14px', color: '#0f172a', margin: 0, lineHeight: 1.3 }}>
            {course?.title}
          </h2>
          {/* Progress bar */}
          <div style={{ marginTop: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>
              <span>Progress</span>
              <span>{currentGlobal + 1} / {totalAllLessons}</span>
            </div>
            <div style={{ background: '#e2e8f0', borderRadius: '99px', height: '5px' }}>
              <div style={{
                background: 'linear-gradient(90deg, #10b981, #059669)',
                borderRadius: '99px',
                height: '100%',
                width: `${((currentGlobal + 1) / totalAllLessons) * 100}%`,
                transition: 'width 0.4s ease',
              }} />
            </div>
          </div>
        </div>

        {/* Module / Lesson navigation */}
        <nav style={{ flex: 1, padding: '0.75rem', overflowY: 'auto' }}>
          {course?.modules.map((mod, mIdx) => (
            <div key={mod._id} style={{ marginBottom: '8px' }}>
              <p style={{
                fontSize: '10px', fontWeight: '700', color: '#94a3b8',
                textTransform: 'uppercase', letterSpacing: '0.07em',
                padding: '6px 8px', margin: 0,
              }}>
                {mIdx + 1}. {mod.title}
              </p>
              {mod.lessons.map((lesson, lIdx) => {
                const isActive = mIdx === activeModule && lIdx === activeLesson;
                return (
                  <button
                    key={lesson._id}
                    onClick={() => { setActiveModule(mIdx); setActiveLesson(lIdx); }}
                    style={{
                      width: '100%', textAlign: 'left',
                      padding: '8px 12px', borderRadius: '10px', border: 'none',
                      background: isActive ? 'linear-gradient(135deg, #10b981, #059669)' : 'transparent',
                      color: isActive ? '#fff' : '#475569',
                      fontSize: '13px', fontWeight: isActive ? '600' : '400',
                      cursor: 'pointer', transition: 'all 0.15s',
                      marginBottom: '2px',
                    }}
                  >
                    <span style={{ opacity: 0.7, fontSize: '11px', marginRight: '6px', fontFamily: 'monospace' }}>
                      {mIdx + 1}.{lIdx + 1}
                    </span>
                    {lesson.title}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      {/* ── CENTER: Lesson Content ─── */}
      <main style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        <div style={{ maxWidth: '800px', width: '100%', margin: '0 auto', padding: '2.5rem 2rem', flex: 1 }}>
          {loadingLesson ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '6rem', gap: '12px', color: '#64748b' }}>
              <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
              <span>Loading lesson…</span>
            </div>
          ) : lessonData ? (
            <>
              <div style={{ marginBottom: '2rem' }}>
                <p style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '6px' }}>
                  Module {activeModule + 1} · Lesson {activeLesson + 1}
                </p>
                <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                  {lessonData.title}
                </h1>
                <div style={{ height: '3px', width: '48px', background: 'linear-gradient(90deg, #10b981, #3b82f6)', borderRadius: '99px', marginTop: '12px' }} />
              </div>
              <LessonRenderer blocks={lessonData.content} />
            </>
          ) : null}

          {/* Navigation buttons */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3rem', paddingTop: '1.5rem', borderTop: '1px solid #f1f5f9' }}>
            <button
              id="lesson-prev-btn"
              disabled={isFirst}
              onClick={goPrev}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '10px 20px', border: '1px solid #e2e8f0', borderRadius: '12px',
                background: '#fff', color: isFirst ? '#cbd5e1' : '#475569',
                fontWeight: '500', fontSize: '14px', cursor: isFirst ? 'not-allowed' : 'pointer',
                transition: 'all 0.15s',
              }}
            >
              <ChevronLeft size={18} /> Previous
            </button>
            <button
              id="lesson-next-btn"
              disabled={isLast}
              onClick={goNext}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '10px 20px', borderRadius: '12px', border: 'none',
                background: isLast ? '#e2e8f0' : 'linear-gradient(135deg, #10b981, #059669)',
                color: isLast ? '#94a3b8' : '#fff',
                fontWeight: '600', fontSize: '14px', cursor: isLast ? 'not-allowed' : 'pointer',
                transition: 'all 0.15s',
              }}
            >
              Next <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </main>

      {/* ── RIGHT SIDEBAR: AI Assistant ─── */}
      <aside style={{
        width: '300px', minWidth: '260px',
        borderLeft: '1px solid #e2e8f0',
        display: 'flex', flexDirection: 'column',
        background: '#f8fafc',
      }}>
        <div style={{ padding: '1.25rem', borderBottom: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#059669', fontWeight: '700', marginBottom: '4px' }}>
            <Sparkles size={16} /> AI Study Guide
          </div>
          <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>
            Ask questions about this lesson's content.
          </p>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {aiMessages.map((msg, i) => (
            <div key={i} style={{
              padding: '10px 14px',
              borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
              background: msg.role === 'user' ? 'linear-gradient(135deg, #10b981, #059669)' : '#fff',
              color: msg.role === 'user' ? '#fff' : '#374151',
              fontSize: '13px', lineHeight: '1.5',
              border: msg.role === 'ai' ? '1px solid #e2e8f0' : 'none',
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '85%',
            }}>
              {msg.text}
            </div>
          ))}
          {aiLoading && (
            <div style={{ display: 'flex', gap: '4px', padding: '8px 14px', background: '#fff', borderRadius: '16px 16px 16px 4px', border: '1px solid #e2e8f0', width: 'fit-content' }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: '6px', height: '6px', borderRadius: '50%', background: '#10b981',
                  animation: `bounce 1s ease-in-out ${i * 0.15}s infinite`,
                }} />
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleAiSubmit} style={{ padding: '1rem', borderTop: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              id="ai-assistant-input"
              type="text"
              placeholder="Ask the AI…"
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              style={{
                flex: 1, padding: '10px 14px',
                background: '#fff', border: '1px solid #e2e8f0',
                borderRadius: '10px', fontSize: '13px', outline: 'none',
                color: '#0f172a',
              }}
            />
            <button
              id="ai-assistant-submit"
              type="submit"
              disabled={aiLoading}
              style={{
                padding: '10px 12px',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                border: 'none', borderRadius: '10px',
                color: '#fff', cursor: aiLoading ? 'not-allowed' : 'pointer',
              }}
            >
              <Send size={15} />
            </button>
          </div>
        </form>
      </aside>

      <style>{`
        @keyframes spin   { to   { transform: rotate(360deg); } }
        @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
      `}</style>
    </div>
  );
};

export default CoursePage;