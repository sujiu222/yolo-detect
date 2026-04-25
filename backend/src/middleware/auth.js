const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'yolo-detect-secret-2024';

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: '未授权，请先登录' });
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Token 无效或已过期' });
  }
}

module.exports = { authMiddleware, JWT_SECRET };
