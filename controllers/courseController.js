const { GoogleGenerativeAI } = require('@google/generative-ai');
const https = require('https');
const { Course, Module, Lesson } = require('../models/types');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ─── Prompt builder ──────────────────────────────────────────────────────────
function buildCoursePrompt(topic) {
  return `
You are an expert curriculum designer. Generate a complete, detailed online course about: "${topic}".

Return ONLY valid JSON (no markdown, no extra text) matching this exact structure:

{
  "title": "Course title",
  "description": "2-3 sentence course overview",
  "objective" : "What will students learn? 3-5 sentences.",
  "tags": ["tag1", "tag2"],
  "modules": [
    {
      "title": "Module title",
      "lessons": [
        {
          "title": "Lesson title",
          "content": [
            { "type": "heading", "text": "Section heading" },
            { "type": "paragraph", "text": "Detailed explanation paragraph..." },
            { "type": "code", "language": "python", "text": "# code example\\nprint('hello')" },
            { "type" : "paragraph", "text": "Lesson Objectives like understadings, identify, analyze " },
            { "type": "video", "searchQuery": "concise YouTube search phrase for this lesson topic" },
            { "type": "mcq", "question": "Test question?", "options": ["Option A", "Option B", "Option C", "Option D"], "answer": 0 }
          ]
        }
      ]
    }
  ]
}

Rules:
- Generate 3-5 modules
- Each module must have 2-4 lessons
- Each lesson content must have at least: 1 heading, 2 paragraphs, 1 video block, and 2-3 mcq
- Include code blocks where relevant
- For video blocks, write a concise, specific YouTube search phrase (e.g. "Python list comprehension tutorial" or "React useState hook explained")
- MCQ answer is the 0-based index of the correct option
- Return ONLY the raw JSON object, nothing else
`.trim();
}

// ─── Generate Course (POST /api/courses/generate) ────────────────────────────
const generateCourse = async (req, res) => {
  try {
    const { topic } = req.body;
    if (!topic || !topic.trim()) {
      return res.status(400).json({ message: 'A topic is required.' });
    }

    //  Call Gemini
    const model  = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
    const result = await model.generateContent(buildCoursePrompt(topic));
    const raw    = result.response.text();
    //console.log('Raw Gemini response:\n', raw); // for debugging
    //  Strip any markdown code fences Gemini might add
    const jsonText = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
    let courseData;
    try {
      courseData = JSON.parse(jsonText);
    } catch (parseErr) {
      console.error('Gemini JSON parse error. Raw response:\n', raw);
      return res.status(502).json({ message: 'AI returned invalid JSON. Try again.' });
    }

    // 3. Save to MongoDB: Course → Modules → Lessons
    const savedCourse = await Course.create({
      title:       courseData.title,
      description: courseData.description || '',
      tags:        courseData.tags || [],
      creator:     req.user.id,
      modules:     [],
    });

    for (const mod of courseData.modules) {
      const savedModule = await Module.create({
        title:   mod.title,
        course:  savedCourse._id,
        lessons: [],
      });

      for (const lesson of mod.lessons) {
        const savedLesson = await Lesson.create({
          title:   lesson.title,
          content: lesson.content,
          module:  savedModule._id,
        });
        savedModule.lessons.push(savedLesson._id);
      }

      await savedModule.save();
      savedCourse.modules.push(savedModule._id);
    }

    await savedCourse.save();

    // 4. Return course with populated data
    const fullCourse = await Course.findById(savedCourse._id)
      .populate({
        path: 'modules',
        populate: { path: 'lessons' },
      });

    res.status(201).json({ course: fullCourse });

  } catch (err) {
    console.error('generateCourse error:', err);
    res.status(500).json({ message: 'Failed to generate course.', error: err.message });
  }
};

// ─── Get all courses for the logged-in user (GET /api/courses/my-courses) ────
const getCoursesByUser = async (req, res) => {
  try {
    const courses = await Course.find({ creator: req.user.id })
      .select('title description tags modules createdAt')
      .sort({ createdAt: -1 });

    res.json({ courses });
  } catch (err) {
    console.error('getCoursesByUser error:', err);
    res.status(500).json({ message: 'Failed to fetch courses.' });
  }
};

// ─── Get one course with modules (GET /api/courses/:courseId) ─────────────────
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findOne({ _id: req.params.courseId, creator: req.user.id })
      .populate({
        path: 'modules',
        populate: { path: 'lessons', select: 'title' }, // only titles in sidebar
      });

    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    res.json({ course });
  } catch (err) {
    console.error('getCourseById error:', err);
    res.status(500).json({ message: 'Failed to fetch course.' });
  }
};

// ─── Get one module (GET /api/courses/module/:moduleId) ───────────────────────
const getModuleById = async (req, res) => {
  try {
    const module = await Module.findById(req.params.moduleId).populate('lessons');
    if (!module) {
      return res.status(404).json({ message: 'Module not found.' });
    }
    res.json({ module });
  } catch (err) {
    console.error('getModuleById error:', err);
    res.status(500).json({ message: 'Failed to fetch module.' });
  }
};

// ─── Get one lesson with full content (GET /api/courses/lesson/:lessonId) ─────
const getLessonById = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.lessonId);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found.' });
    }
    res.json({ lesson });
  } catch (err) {
    console.error('getLessonById error:', err);
    res.status(500).json({ message: 'Failed to fetch lesson.' });
  }
};

// ─── YouTube Search Proxy (GET /api/courses/youtube?q=...&maxResults=3) ────────
const searchYouTube = async (req, res) => {
  try {
    const q          = encodeURIComponent((req.query.q || '').trim());
    const maxResults = Math.min(parseInt(req.query.maxResults || '3', 10), 6);
    const apiKey     = process.env.YOUTUBE_API_KEY;

    if (!q) return res.status(400).json({ message: 'Search query is required.' });
    if (!apiKey || apiKey === 'YOUR_YOUTUBE_API_V3_KEY_HERE') {
      return res.status(503).json({ message: 'YouTube API key not configured on server.' });
    }

    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=${maxResults}&q=${q}&key=${apiKey}`;

    const data = await new Promise((resolve, reject) => {
      https.get(url, (ytRes) => {
        let raw = '';
        ytRes.on('data', chunk => { raw += chunk; });
        ytRes.on('end', () => {
          try { resolve(JSON.parse(raw)); }
          catch (e) { reject(e); }
        });
      }).on('error', reject);
    });

    if (data.error) {
      console.error('YouTube API error:', data.error);
      return res.status(502).json({ message: data.error.message || 'YouTube API error.' });
    }

    const videos = (data.items || []).map(item => ({
      videoId:     item.id.videoId,
      title:       item.snippet.title,
      channelName: item.snippet.channelTitle,
      thumbnail:   item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url,
      publishedAt: item.snippet.publishedAt,
    }));

    res.json({ videos });
  } catch (err) {
    console.error('searchYouTube error:', err);
    res.status(500).json({ message: 'Failed to fetch YouTube videos.', error: err.message });
  }
};

module.exports = { generateCourse, getCoursesByUser, getCourseById, getModuleById, getLessonById, searchYouTube };
