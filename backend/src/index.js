const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { createServer } = require('http');
const { WebSocketServer } = require('ws');

const authRoutes = require('./routes/auth');
const detectRoutes = require('./routes/detect');

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server, path: '/ws/camera' });

// 确保上传目录存在
const uploadsDir = path.join(__dirname, '../uploads');
const resultsDir = path.join(__dirname, '../results');
[uploadsDir, resultsDir].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

app.use(cors({ origin: '*' }));
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));
app.use('/results', express.static(resultsDir));

app.use('/api/auth', authRoutes);
app.use('/api/detect', detectRoutes);

// WebSocket 摄像头实时检测
require('./routes/camera')(wss);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 后端服务启动: http://localhost:${PORT}`);
});
