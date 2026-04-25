const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { execFile, spawn } = require('child_process');
const { v4: uuidv4 } = require('uuid');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// 优先使用项目根目录的 .venv，fallback 到系统 python3
const PROJECT_ROOT = path.resolve(__dirname, '../../../');
const VENV_PYTHON = path.join(PROJECT_ROOT, '.venv/bin/python3');
const PYTHON_BIN = fs.existsSync(VENV_PYTHON) ? VENV_PYTHON : 'python3';

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads'),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});
const upload = multer({ storage });

const PYTHON_DIR = path.join(__dirname, '../python');
const RESULTS_DIR = path.join(__dirname, '../../results');

// POST /api/detect/image
router.post('/image', authMiddleware, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: '请上传图片文件' });
  }

  const model = req.body.model || 'yolov8n';
  const inputPath = req.file.path;
  const outputFilename = `result_${uuidv4()}.jpg`;
  const outputPath = path.join(RESULTS_DIR, outputFilename);
  const scriptPath = path.join(PYTHON_DIR, 'detect_image.py');

  execFile(PYTHON_BIN, [scriptPath, inputPath, outputPath, model], (err, stdout, stderr) => {
    if (err) {
      console.error('detect_image error:', stderr);
      return res.status(500).json({ success: false, message: '检测失败', error: stderr });
    }

    try {
      // ultralytics 会向 stdout 输出进度信息，取最后一行 JSON
      const lastLine = stdout.trim().split('\n').filter(l => l.trim().startsWith('{')).pop();
      const result = JSON.parse(lastLine);
      if (!result.success) {
        return res.status(500).json({ success: false, message: result.error });
      }
      res.json({
        success: true,
        detections: result.detections,
        count: result.count,
        result_image: `/results/${outputFilename}`
      });
    } catch {
      res.status(500).json({ success: false, message: '解析检测结果失败' });
    }
  });
});

// POST /api/detect/video  (SSE 推送进度)
router.post('/video', authMiddleware, upload.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: '请上传视频文件' });
  }

  const model = req.body.model || 'yolov8n';
  const inputPath = req.file.path;
  const outputFilename = `result_${uuidv4()}.mp4`;
  const outputPath = path.join(RESULTS_DIR, outputFilename);
  const scriptPath = path.join(PYTHON_DIR, 'detect_video.py');

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const proc = spawn(PYTHON_BIN, [scriptPath, inputPath, outputPath, model]);

  proc.stdout.on('data', (chunk) => {
    const lines = chunk.toString().split('\n').filter(l => l.trim());
    for (const line of lines) {
      try {
        const data = JSON.parse(line);
        res.write(`data: ${JSON.stringify(data)}\n\n`);
      } catch {
        // 忽略非 JSON 行
      }
    }
  });

  proc.stderr.on('data', (chunk) => {
    console.error('detect_video stderr:', chunk.toString());
  });

  proc.on('close', (code) => {
    if (code !== 0) {
      res.write(`data: ${JSON.stringify({ success: false, error: '视频检测失败' })}\n\n`);
    } else {
      res.write(`data: ${JSON.stringify({ done: true, result_video: `/results/${outputFilename}` })}\n\n`);
    }
    res.end();
  });

  req.on('close', () => proc.kill());
});

module.exports = router;
