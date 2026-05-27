const express = require('express');
const loginRouter = express.Router();

loginRouter.post('/', (req, res) => {
  const { email, name, displayName } = req.body;  
});  