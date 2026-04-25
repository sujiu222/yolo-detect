const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const PYTHON_DIR = path.join(__dirname, '../python');

// 优先使用项目根目录的 .venv，fallback 到系统 python3
const PROJECT_ROOT = path.resolve(__dirname, '../../../');
const VENV_PYTHON = path.join(PROJECT_ROOT, '.venv/bin/python3');
const PYTHON_BIN = fs.existsSync(VENV_PYTHON) ? VENV_PYTHON : 'python3';

/**
 * @param {import('ws').WebSocketServer} wss
 */
module.exports = function setupCamera(wss) {
  // 跟踪每个连接对应的 Python 子进程
  const procs = new Map();

  wss.on('connection', (ws) => {
    console.log('摄像头 WebSocket 连接建立');
    let proc = null;
    let model = 'yolov8n';

    ws.on('message', (raw) => {
      let msg;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }

      // 处理模型切换
      if (msg.type === 'config') {
        if (msg.model) model = msg.model;
        if (proc) {
          proc.kill();
          proc = null;
          procs.delete(ws);
        }
        return;
      }

      if (msg.type !== 'frame' || !msg.data) return;

      // 懒启动 Python 子进程
      if (!proc) {
        const scriptPath = path.join(PYTHON_DIR, 'detect_camera.py');
        proc = spawn(PYTHON_BIN, [scriptPath, model]);
        procs.set(ws, proc);

        let buffer = '';
        proc.stdout.on('data', (chunk) => {
          buffer += chunk.toString();
          const lines = buffer.split('\n');
          buffer = lines.pop();

          for (const line of lines) {
            if (!line.trim()) continue;
            try {
              const result = JSON.parse(line);
              if (ws.readyState === ws.OPEN) {
                ws.send(JSON.stringify({ type: 'result', ...result }));
              }
            } catch {
              // 忽略非 JSON 输出
            }
          }
        });

        proc.stderr.on('data', (chunk) => {
          console.error('detect_camera stderr:', chunk.toString());
        });

        proc.on('close', (code) => {
          console.log(`detect_camera.py 退出，code=${code}`);
          procs.delete(ws);
          proc = null;
        });
      }

      // 发送 base64 帧到 Python stdin（每帧一行）
      if (proc && proc.stdin.writable) {
        proc.stdin.write(msg.data + '\n');
      }
    });

    ws.on('close', () => {
      console.log('摄像头 WebSocket 连接关闭');
      const p = procs.get(ws);
      if (p) {
        p.kill();
        procs.delete(ws);
      }
    });

    ws.on('error', (err) => {
      console.error('WebSocket 错误:', err.message);
    });
  });
};
