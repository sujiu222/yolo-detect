import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';

const stats = [
  { label: '支持模型', value: '4', icon: '🧠' },
  { label: '检测类别', value: '80+', icon: '🏷️' },
  { label: '支持格式', value: '图片/视频/摄像头', icon: '📁' },
  { label: '实时推理', value: 'WebSocket', icon: '⚡' },
];

const features = [
  { to: '/image-detect', icon: '🖼️', title: '图片检测', desc: '上传图片，识别其中的目标物体，输出标注结果图和置信度列表。' },
  { to: '/video-detect', icon: '🎬', title: '视频检测', desc: '上传视频文件，逐帧检测并生成标注视频，实时进度条显示。' },
  { to: '/camera-detect', icon: '📷', title: '摄像头检测', desc: '调用本地摄像头，实时推流检测，左右对比原始与标注画面。' },
];

const models = [
  { name: 'yolov8n', desc: 'Nano — 最快，适合实时场景', badge: '推荐' },
  { name: 'yolov8s', desc: 'Small — 速度与精度均衡' },
  { name: 'yolov8m', desc: 'Medium — 精度更高' },
  { name: 'yolo11n', desc: 'YOLOv11 Nano — 新一代模型' },
];

export default function Home() {
  const navigate = useNavigate();
  const username = localStorage.getItem('username') || 'User';

  return (
    <Layout>
      <div className="p-8 space-y-8">
        {/* 欢迎横幅 */}
        <div className="rounded-2xl bg-gradient-to-r from-green-900/60 to-gray-800/60 border border-green-700/30 p-8">
          <h2 className="text-2xl font-bold text-white mb-2">欢迎回来，{username} 👋</h2>
          <p className="text-gray-400 text-sm">选择下方功能开始目标检测，支持 YOLOv8 多种模型。</p>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon }) => (
            <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <div className="text-2xl mb-2">{icon}</div>
              <div className="text-xl font-bold text-white">{value}</div>
              <div className="text-xs text-gray-500 mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* 功能入口 */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">功能入口</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {features.map(({ to, icon, title, desc }) => (
              <button
                key={to}
                onClick={() => navigate(to)}
                className="text-left bg-gray-900 border border-gray-800 hover:border-green-600/50 rounded-xl p-6 transition-all hover:bg-gray-800/60 group"
              >
                <div className="text-3xl mb-3">{icon}</div>
                <div className="font-semibold text-white group-hover:text-green-400 transition-colors mb-2">{title}</div>
                <div className="text-xs text-gray-500 leading-relaxed">{desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 支持模型 */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">支持模型</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {models.map(({ name, desc, badge }) => (
              <div key={name} className="flex items-center gap-4 bg-gray-900 border border-gray-800 rounded-xl px-5 py-4">
                <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono text-green-300">{name}</span>
                    {badge && <span className="text-xs bg-green-600/30 text-green-400 px-2 py-0.5 rounded-full">{badge}</span>}
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
