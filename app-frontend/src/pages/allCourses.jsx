import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/api";
import { BookOpen, Clock, LogOut, Plus, Loader2 } from 'lucide-react';

const LEVEL_COLORS = {
  Beginner:     { bg: '#dcfce7', text: '#16a34a' },
  Intermediate: { bg: '#dbeafe', text: '#2563eb' },
  Advanced:     { bg: '#ede9fe', text: '#7c3aed' },
};

const CourseDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const { user, logout }      = useAuth();
  const navigate              = useNavigate();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const { data } = await api.get('/courses/my-courses');
        setCourses(data.courses);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load courses.');
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const formatDate = (iso) => new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f8fafc',
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
    }}>
      {/* Header */}
      <header style={{
        background: '#fff',
        borderBottom: '1px solid #e2e8f0',
        padding: '1rem 2rem',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        position: 'sticky', top: 0, zIndex: 10,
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
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            id="dashboard-new-course-btn"
            onClick={() => navigate('/')}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 16px',
              background: 'linear-gradient(135deg, #10b981, #059669)',
              color: '#fff', border: 'none', borderRadius: '10px',
              fontWeight: '600', fontSize: '13px', cursor: 'pointer',
            }}
          >
            <Plus size={15} /> New Course
          </button>
          <button
            id="dashboard-logout-btn"
            onClick={() => { logout(); navigate('/login'); }}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 12px', background: 'none',
              border: '1px solid #e2e8f0', borderRadius: '10px',
              color: '#64748b', fontSize: '13px', cursor: 'pointer',
            }}
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </header>

      {/* Body */}
      <main style={{ padding: '2.5rem 2rem', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
            My Learning Journey
          </h1>
          <p style={{ color: '#64748b', marginTop: '6px', fontSize: '15px' }}>
            Hi {user?.displayName} — pick up where you left off or generate a new course.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '5rem', gap: '12px', color: '#64748b' }}>
            <Loader2 size={22} style={{ animation: 'spin 1s linear infinite' }} />
            <span>Loading your courses…</span>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div style={{
            background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626',
            borderRadius: '12px', padding: '16px 20px', fontSize: '14px',
          }}>
            {error}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && courses.length === 0 && (
          <div style={{
            textAlign: 'center', padding: '5rem 2rem',
            background: '#fff', borderRadius: '20px', border: '2px dashed #e2e8f0',
          }}>
            <div style={{ fontSize: '48px', marginBottom: '1rem' }}>📚</div>
            <h2 style={{ color: '#0f172a', fontSize: '20px', margin: '0 0 8px' }}>No courses yet</h2>
            <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
              Generate your first AI course in seconds!
            </p>
            <button
              onClick={() => navigate('/')}
              style={{
                padding: '12px 24px',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: '#fff', border: 'none', borderRadius: '12px',
                fontWeight: '600', fontSize: '14px', cursor: 'pointer',
              }}
            >
              Generate a Course
            </button>
          </div>
        )}

        {/* Course Grid */}
        {!loading && !error && courses.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '1.5rem',
          }}>
            {courses.map((course) => (
              <div
                key={course._id}
                style={{
                  background: '#fff',
                  borderRadius: '20px',
                  border: '1px solid #e2e8f0',
                  overflow: 'hidden',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.10)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
                onClick={() => navigate(`/course/${course._id}`)}
              >
                {/* Top accent bar */}
                <div style={{
                  height: '4px',
                  background: 'linear-gradient(90deg, #10b981, #3b82f6)',
                }} />

                <div style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: 0, flex: 1, lineHeight: 1.3 }}>
                      {course.title}
                    </h3>
                  </div>

                  <p style={{ color: '#64748b', fontSize: '13px', lineHeight: '1.5', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {course.description || 'No description available.'}
                  </p>

                  {/* Tags */}
                  {course.tags?.length > 0 && (
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '1rem' }}>
                      {course.tags.slice(0, 3).map(tag => (
                        <span key={tag} style={{
                          background: '#f1f5f9', color: '#475569',
                          padding: '2px 10px', borderRadius: '20px',
                          fontSize: '11px', fontWeight: '500',
                        }}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#94a3b8', fontSize: '12px' }}>
                      <BookOpen size={13} />
                      <span>{course.modules?.length || 0} modules</span>
                    </div>
                    <span style={{ fontSize: '11px', color: '#94a3b8' }}>{formatDate(course.createdAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default CourseDashboard;