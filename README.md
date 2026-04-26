# YOLO 目标检测平台

基于 YOLOv8 的全栈目标检测平台，支持图片检测、视频检测和摄像头实时检测。

![登录页](https://img.shields.io/badge/Node.js-18%2B-green) ![Python](https://img.shields.io/badge/Python-3.8%2B-blue)

## 功能

- 🖼️ **图片检测**：上传图片，输出标注结果图和目标列表
- 🎬 **视频检测**：上传视频，逐帧检测，实时进度条
- 📷 **摄像头检测**：调用本地摄像头，实时推流检测（左右对比画面）
- 🔐 **用户认证**：JWT 登录注册，演示账号开箱即用

## 环境要求

| 依赖 | 版本 | 检查命令 |
|------|------|----------|
| Node.js | 18+ | `node -v` |
| Python | 3.8+ | `python3 --version` |
| uv | 任意 | `uv --version` |

## 快速启动

### 第一步：克隆项目

```bash
git clone https://github.com/sujiu222/yolo-detect.git
cd yolo-detect
```

### 第二步：安装 uv（Python 包管理器）

uv 是高性能的 Python 包管理工具，用于创建隔离的虚拟环境，避免污染系统 Python。

**macOS / Linux：**
```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```
安装完成后重启终端，或执行 `source ~/.zshrc`（zsh）/ `source ~/.bashrc`（bash）。

**Windows（PowerShell）：**
```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```
安装完成后重启终端。

验证安装：
```bash
uv --version
```

### 第三步：初始化 Python 虚拟环境

在项目根目录执行：

**macOS / Linux：**
```bash
uv venv .venv --python 3.11
source .venv/bin/activate
uv pip install ultralytics opencv-python numpy -i https://pypi.tuna.tsinghua.edu.cn/simple
```

**Windows（PowerShell）：**
```powershell
uv venv .venv --python 3.11
.venv\Scripts\activate
uv pip install ultralytics opencv-python numpy -i https://pypi.tuna.tsinghua.edu.cn/simple
```

验证安装：
```bash
python -c "from ultralytics import YOLO; print('Python 环境 OK')"
```

> 首次运行会自动下载 YOLOv8 模型权重（约 6MB），需要访问 GitHub，国内可能较慢。

### 第三步：启动后端

```bash
cd backend
npm install
npm run dev
```

后端启动后监听 **http://localhost:3001**，看到 `🚀 后端服务启动` 即成功。

### 第四步：启动前端（新开一个终端）

```bash
cd frontend
npm install
npm run dev
```

前端启动后访问 **http://localhost:5173**

### 第五步：登录使用

打开浏览器访问 http://localhost:5173，使用演示账号登录：

```
用户名: demo
密码:   demo123
```

## 目录结构

```
yolo-detect/
├── backend/              # Node.js 后端
│   └── src/
│       ├── index.js      # 服务入口
│       ├── middleware/   # JWT 认证
│       ├── routes/       # API 路由
│       └── python/       # Python 推理脚本
└── frontend/             # React 前端
    └── src/
        ├── pages/        # 页面组件
        ├── components/   # 公共组件
        ├── api/          # axios 封装
        └── hooks/        # 自定义 Hook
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

| 模型 | 速度 | 精度 | 推荐场景 |
|------|------|------|----------|
| yolov8n | ⚡⚡⚡ | ★★☆ | 实时摄像头 |
| yolov8s | ⚡⚡☆ | ★★★ | 均衡使用 |
| yolov8m | ⚡☆☆ | ★★★★ | 高精度图片 |
| yolo11n | ⚡⚡⚡ | ★★★ | 新一代推荐 |

## 常见问题

**Q: `pip3` 命令不存在？**
```bash
python3 -m pip install ultralytics opencv-python
```

**Q: 图片/视频检测失败？**
确认 Python 依赖已正确安装：
```bash
python3 -c "import ultralytics, cv2; print('OK')"
```

**Q: 摄像头检测没有标注画面？**
摄像头检测需要在 `localhost` 或 HTTPS 环境下运行，直接访问 http://localhost:5173 即可。

**Q: 下载模型权重很慢？**
首次运行会从 GitHub 下载约 6MB 的模型文件，可以手动下载后放到项目根目录：
- [yolov8n.pt](https://github.com/ultralytics/assets/releases/download/v8.4.0/yolov8n.pt)

## 注意事项

- 用户数据存储在内存中，服务重启后清空（演示用途）
- 视频检测耗时较长，推荐使用 yolov8n 模型
- 生产环境请修改 `JWT_SECRET` 环境变量
