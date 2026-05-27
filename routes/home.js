const express = require('express');
const homeRouter = express.Router();

// Home page route
homeRouter.get('/', (req, res) => {
  res.send('Welcome to the AI-Enhanced Learning Platform!');
});

module.exports = homeRouter;