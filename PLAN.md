# YOLO 目标检测平台 - 完整实现计划

## 项目概述

Node.js 前后端 + Python YOLO 检测的全栈平台，包含登录注册、图片检测、视频检测，以及加分项：实时摄像头检测。

## 技术栈

- **前端**: React + Vite + Tailwind CSS + React Router
- **后端**: Node.js + Express + Multer（文件上传）+ JWT（认证）+ WebSocket（实时摄像头）
- **识别**: Python 3 + Ultralytics（YOLOv8）
- **通信**: REST API（图片/视频）+ WebSocket（摄像头实时流）

## 目录结构

```
yolo-detect-platform/
├── backend/
│   ├── package.json
│   └── src/
│       ├── index.js                  # Express + WebSocket 服务入口
│       ├── middleware/
│       │   └── auth.js               # JWT 认证中间件
│       ├── routes/
│       │   ├── auth.js               # POST /api/auth/register, /api/auth/login
│       │   ├── detect.js             # POST /api/detect/image, /api/detect/video
│       │   └── camera.js             # WebSocket /ws/camera 实时检测
│       └── python/
│           ├── detect_image.py       # 图片推理脚本
│           ├── detect_video.py       # 视频推理脚本
│           └── detect_camera.py      # 摄像头帧推理脚本
│
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                   # 路由配置
│       ├── api/index.js              # axios 封装 + 拦截器
│       ├── hooks/useAuth.js          # 登录状态 hook
│       ├── components/Layout.jsx     # 侧边栏布局
│       └── pages/
│           ├── Login/index.jsx       # 登录 + 注册页
│           ├── Home/index.jsx        # 主页 Dashboard
│           ├── ImageDetect/index.jsx # 图片检测页
│           ├── VideoDetect/index.jsx # 视频检测页
│           └── CameraDetect/index.jsx# 摄像头实时检测（加分项）
│
├── .claude/settings.local.json      # bypassPermissions
├── PLAN.md
└── README.md
```

## 实现步骤

### Step 1: 后端 index.js
- Express 初始化，CORS，JSON 解析
- 静态文件服务 uploads/ 和 results/
- HTTP Server + WebSocketServer（路径 /ws/camera）
- 自动创建 uploads/ 和 results/ 目录
- 挂载 /api/auth 和 /api/detect 路由

### Step 2: JWT 认证中间件 (middleware/auth.js)
- authMiddleware 验证 Bearer Token
- 导出 JWT_SECRET

### Step 3: 认证路由 (routes/auth.js)
- POST /api/auth/register — bcrypt 加密，内存 Map 存储
- POST /api/auth/login — 返回 JWT token（24h 有效）
- 初始化演示账号：demo / demo123

### Step 4: Python 推理脚本

**detect_image.py**
```
用法: python detect_image.py <image_path> <output_path> [model]
stdout 输出 JSON:
{
  "success": true,
  "detections": [{"label": "person", "confidence": 0.92, "bbox": [x1,y1,x2,y2]}],
  "count": 1,
  "result_image": "results/xxx.jpg"
}
```

**detect_video.py**
```
用法: python detect_video.py <video_path> <output_path> [model]
stdout 逐行输出:
{"progress": 45}
{"progress": 100, "success": true, "frame_count": 120, "result_video": "results/xxx.mp4"}
```

**detect_camera.py**
```
用法: python detect_camera.py [model]
从 stdin 读取 base64 帧（每行一帧），stdout 输出:
{"detections": [...], "annotated_frame": "<base64>"}
```

模型选项: yolov8n（默认）/ yolov8s / yolov8m / yolo11n

### Step 5: 检测路由 (routes/detect.js)
- POST /api/detect/image — Multer 接收图片，execFile 调用 detect_image.py
- POST /api/detect/video — Multer 接收视频，spawn 调用 detect_video.py，SSE 推送进度
- 两个接口都需要 JWT 认证

### Step 6: 摄像头 WebSocket (routes/camera.js)
- 接收前端 base64 帧
- 启动 detect_camera.py 子进程
- 将标注帧发回前端

### Step 7: 前端框架
**package.json 依赖**: react, react-dom, react-router-dom, axios, tailwindcss, @vitejs/plugin-react, vite

**App.jsx 路由**:
- /login → Login（未登录重定向）
- / → Home（需登录）
- /image-detect → ImageDetect（需登录）
- /video-detect → VideoDetect（需登录）
- /camera-detect → CameraDetect（需登录）

**api/index.js**:
- axios 实例 baseURL=http://localhost:3001
- 请求拦截器：附加 Authorization: Bearer <token>
- 响应拦截器：401 跳转 /login

### Step 8: 登录页 (pages/Login/index.jsx)
UI：深色渐变背景 + 玻璃态卡片
- 左侧：品牌区域（YOLO 图标 + 项目介绍）
- 右侧：登录/注册 Tab
  - 登录：用户名 + 密码 + 登录按钮
  - 注册：用户名 + 邮箱 + 密码 + 确认密码 + 注册按钮
- 底部：演示账号提示 demo/demo123

### Step 9: 主页 Dashboard (pages/Home/index.jsx)
UI：侧边栏 + 主内容区
- 顶部导航：Logo + 用户名 + 退出
- 侧边栏：主页、图片检测、视频检测、摄像头检测
- 主内容：
  - 欢迎横幅（渐变）
  - 4 个统计卡片
  - 3 个功能快捷入口
  - 支持模型列表

### Step 10: 图片检测页 (pages/ImageDetect/index.jsx)
- 左侧：拖拽上传区 + 模型选择 + 检测按钮
- 右侧：结果图 + 目标列表（label/confidence）+ 下载按钮

### Step 11: 视频检测页 (pages/VideoDetect/index.jsx)
- 上传区（mp4/avi/mov）+ 模型选择
- 实时进度条（SSE）
- 结果视频播放器 + 统计信息

### Step 12: 摄像头检测页 (pages/CameraDetect/index.jsx) ⭐加分项
- 左右双画面：原始摄像头 vs YOLO 标注画面
- 开始/停止按钮 + 模型选择 + FPS 显示
- 实时目标列表

实现原理：
1. getUserMedia 获取摄像头流
2. 每 200ms 截帧转 base64
3. WebSocket 发给后端
4. Python 推理后返回标注帧
5. 前端更新右侧画面

### Step 13: README.md

## API 接口

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| POST | /api/auth/register | 否 | 注册 |
| POST | /api/auth/login | 否 | 登录返回 token |
| POST | /api/detect/image | 是 | 图片检测 |
| POST | /api/detect/video | 是 | 视频检测（SSE 进度） |
| WS | /ws/camera | 否 | 摄像头实时检测 |

## 启动方式

```bash
# 1. 安装 Python 依赖
pip install ultralytics

# 2. 后端
cd backend && npm install && npm run dev
# 监听 http://localhost:3001

# 3. 前端
cd frontend && npm install && npm run dev
# 监听 http://localhost:5173

# 演示账号: demo / demo123
```

## 注意事项

1. Python 需要 3.8+，首次运行自动下载 YOLOv8 权重（nano 约 6MB）
2. 视频检测较慢，推荐用 yolov8n
3. 摄像头检测需要 HTTPS 或 localhost
4. 用户数据存内存，重启后清空（演示用）
