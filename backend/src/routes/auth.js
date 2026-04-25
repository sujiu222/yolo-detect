const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// 内存用户存储
const users = new Map();

// 初始化演示账号
(async () => {
  const hash = await bcrypt.hash('demo123', 10);
  users.set('demo', { username: 'demo', email: 'demo@example.com', password: hash });
})();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ success: false, message: '请填写完整信息' });
  }
  if (users.has(username)) {
    return res.status(409).json({ success: false, message: '用户名已存在' });
  }

  const hash = await bcrypt.hash(password, 10);
  users.set(username, { username, email, password: hash });
  res.json({ success: true, message: '注册成功' });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: '请输入用户名和密码' });
  }

  const user = users.get(username);
  if (!user) {
    return res.status(401).json({ success: false, message: '用户名或密码错误' });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ success: false, message: '用户名或密码错误' });
  }

  const token = jwt.sign(
    { username: user.username, email: user.email },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
  res.json({ success: true, token, username: user.username });
});

module.exports = router;
