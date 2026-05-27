import React, { useState, useEffect } from 'react';
import api from '../api/api';

// --- 1. Individual Content Components ---

const HeadingBlock = ({ block }) => (
  <h2 className="text-3xl font-bold mt-4 mb-4 text-gray-900 border-b pb-2">
    {block.text}
  </h2>
);

const ParagraphBlock = ({ block }) => (
  <p className="mb-4 text-gray-800 leading-relaxed">{block.text}</p>
);

const CodeBlock = ({ block }) => (
  <div className="mb-6 rounded-lg bg-gray-900 overflow-hidden shadow-sm">
    <div className="px-4 py-2 bg-gray-800 text-xs text-gray-400 uppercase tracking-wider font-semibold">
      {block.language}
    </div>
    <pre className="p-4 overflow-x-auto">
      <code className="text-sm text-gray-100 font-mono">{block.text}</code>
    </pre>
  </div>
);

const VideoBlock = ({ block }) => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchVideos = async () => {
      const query = block.searchQuery || block.url;
      if (!query || (block.url && block.url.startsWith('http'))) return;
      
      setLoading(true);
      try {
        const { data } = await api.get(`/courses/youtube?q=${encodeURIComponent(query)}&maxResults=1`);
        if (data.videos && data.videos.length > 0) {
          setVideos(data.videos);
        }
      } catch (err) {
        console.error('Failed to fetch video', err);
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, [block.searchQuery, block.url]);

  if (loading) {
    return (
      <div className="mb-6 aspect-video bg-gray-100 rounded-lg shadow-inner flex items-center justify-center overflow-hidden border">
        <span className="text-gray-500">Loading video...</span>
      </div>
    );
  }

  const video = videos[0];

  if (video) {
    return (
      <div className="mb-6 aspect-video bg-black rounded-lg shadow-inner flex flex-col items-center justify-center overflow-hidden border">
        <iframe
          className="w-full h-full"
          src={`https://www.youtube.com/embed/${video.videoId}`}
          title={video.title}
          allowFullScreen
        />
      </div>
    );
  }

  // Fallback
  const isUrl = block.url && block.url.startsWith('http');

  return (
    <div className="mb-6 aspect-video bg-gray-100 rounded-lg shadow-inner flex items-center justify-center overflow-hidden border">
      {isUrl ? (
        <iframe
          className="w-full h-full"
          src={block.url.includes('youtube.com/watch?v=') ? block.url.replace('watch?v=', 'embed/') : block.url}
          title="Video Player"
          allowFullScreen
        />
      ) : (
        <div className="flex flex-col items-center text-gray-500">
          <span className="text-3xl mb-2">🎥</span>
          <span className="font-medium">Video Placeholder: {block.searchQuery || block.url}</span>
        </div>
      )}
    </div>
  );
};

const MCQBlock = ({ block }) => {
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (selected !== null) setSubmitted(true);
  };

  return (
    <div className="mb-6 p-6 border rounded-xl bg-blue-50/50 shadow-sm">
      <h3 className="font-semibold text-lg mb-4 text-gray-900">{block.question}</h3>
      <div className="space-y-3">
        {block.options.map((option, index) => {
          let bgColor = "bg-white hover:bg-gray-50 text-gray-700";
          
          if (submitted) {
            if (index === block.answer) {
              bgColor = "bg-green-100 border-green-500 text-green-900 font-medium";
            } else if (index === selected) {
              bgColor = "bg-red-100 border-red-500 text-red-900";
            } else {
              bgColor = "bg-white opacity-50"; // Dim unselected/incorrect answers
            }
          }

          return (
            <button
              key={index}
              disabled={submitted}
              onClick={() => setSelected(index)}
              className={`w-full text-left p-3 rounded-lg border transition-all ${
                selected === index && !submitted ? 'border-blue-500 bg-blue-100 ring-2 ring-blue-200' : 'border-gray-200'
              } ${bgColor}`}
            >
              {option}
            </button>
          );
        })}
      </div>
      
      {!submitted && (
        <button 
          onClick={handleSubmit} 
          disabled={selected === null}
          className="mt-5 px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg disabled:opacity-50 hover:bg-blue-700 transition-colors"
        >
          Check Answer
        </button>
      )}
    </div>
  );
};

// --- 2. The Component Map ---
const ComponentMap = {
  heading: HeadingBlock,
  paragraph: ParagraphBlock,
  code: CodeBlock,
  video: VideoBlock,
  mcq: MCQBlock,
};

// --- 3. The Master Renderer ---

const LessonRenderer = ({ blocks }) => {
  // Safety check to ensure we received an array
  if (!Array.isArray(blocks) || blocks.length === 0) {
    return <div className="text-gray-500 text-center p-8">No content to display.</div>;
  }

  return (
    <div className="w-full min-h-screen  p-6 bg-green-100 rounded-xl shadow-lg my-8">
      
        {/* // Render the resolved component and pass the entire block object to it.
        // Note: Using `index` as a key is fine for static content, but if you plan 
        // to reorder or delete blocks dynamically, your backend should generate a unique `id` for each block. */}
       <div className="max-w-4xl mx-auto">
        {blocks.map((block, index) => {
          const BlockComponent = ComponentMap[block.type];
          return BlockComponent ? <BlockComponent key={index} block={block} /> : null;
        })}
      </div>
      
    </div>
  );
};

export default LessonRenderer;