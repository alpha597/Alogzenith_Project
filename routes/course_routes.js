const express  = require('express');
const router   = express.Router();
const auth     = require('../middleware/auth');
const {
  generateCourse,
  getCoursesByUser,
  getCourseById,
  getModuleById,
  getLessonById,
  searchYouTube,
} = require('../controllers/courseController');

console.log(generateCourse)
// All routes are protected — require valid JWT
router.get('/youtube',            auth, searchYouTube);     // GET   /api/courses/youtube?q=...
router.post('/generate',          auth, generateCourse);    // POST  /api/courses/generate takes input string which is topic
router.get('/my-courses',         auth, getCoursesByUser);  // GET   /api/courses/my-courses
router.get('/lesson/:lessonId',   auth, getLessonById);     // GET   /api/courses/lesson/:id
router.get('/module/:moduleId',   auth, getModuleById);     // GET   /api/courses/module/:id
router.get('/:courseId',          auth, getCourseById);     // GET   /api/courses/:id

module.exports = router;
