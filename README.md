# YOLO 目标检测平台

基于 YOLOv8 的全栈目标检测平台，支持图片检测、视频检测和摄像头实时检测。

## 技术栈

- **前端**：React + Vite + Tailwind CSS + React Router
- **后端**：Node.js + Express + Multer + JWT + WebSocket
- **推理**：Python 3 + Ultralytics (YOLOv8)

## 快速启动

### 1. 安装 Python 依赖

```bash
pip install ultralytics opencv-python
```

### 2. 启动后端

```bash
cd backend
npm install
npm run dev
# 服务运行在 http://localhost:3001
```

### 3. 启动前端

```bash
cd frontend
npm install
npm run dev
# 服务运行在 http://localhost:5173
```

### 演示账号

```
用户名: demo
密码:   demo123
```

## API 接口

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| POST | /api/auth/register | 否 | 注册新用户 |
| POST | /api/auth/login | 否 | 登录，返回 JWT token |
| POST | /api/detect/image | 是 | 图片目标检测 |
| POST | /api/detect/video | 是 | 视频检测（SSE 进度推送） |
| WS   | /ws/camera | 否 | 摄像头实时检测 |

## 支持模型

| 模型 | 说明 |
|------|------|
| yolov8n | Nano，最快，推荐实时场景 |
| yolov8s | Small，速度与精度均衡 |
| yolov8m | Medium，精度更高 |
| yolo11n | YOLOv11 Nano，新一代 |

## 注意事项

1. Python 需要 3.8+，首次运行自动下载 YOLOv8 权重（nano 约 6MB）
2. 视频检测较慢，推荐使用 yolov8n
3. 摄像头检测需要 HTTPS 或 localhost 环境
4. 用户数据存储在内存中，服务重启后清空（演示用）
