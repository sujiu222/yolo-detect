import { useState, useRef, useEffect, useCallback } from 'react';
import Layout from '../../components/Layout';

const MODELS = ['yolov8n', 'yolov8s', 'yolov8m', 'yolo11n'];
const FRAME_INTERVAL = 200; // ms

export default function CameraDetect() {
  const [model, setModel] = useState('yolov8n');
  const [running, setRunning] = useState(false);
  const [detections, setDetections] = useState([]);
  const [fps, setFps] = useState(0);
  const [error, setError] = useState('');

  const localVideoRef = useRef();
  const annotatedRef = useRef();
  const wsRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);
  const fpsCountRef = useRef(0);
  const fpsTimerRef = useRef(null);

  const stopCamera = useCallback(() => {
    clearInterval(intervalRef.current);
    clearInterval(fpsTimerRef.current);
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (annotatedRef.current) annotatedRef.current.src = '';
    setRunning(false);
    setDetections([]);
    setFps(0);
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  async function startCamera() {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      localVideoRef.current.srcObject = stream;

      const ws = new WebSocket('ws://localhost:3001/ws/camera');
      wsRef.current = ws;

      ws.onopen = () => {
        ws.send(JSON.stringify({ type: 'config', model }));
      };

      ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          if (data.type === 'result') {
            if (data.annotated_frame) {
              annotatedRef.current.src = `data:image/jpeg;base64,${data.annotated_frame}`;
            }
            if (data.detections) setDetections(data.detections);
            fpsCountRef.current += 1;
          }
        } catch {
          // 忽略非 JSON
        }
      };

      ws.onerror = () => setError('WebSocket 连接失败');
      ws.onclose = () => { if (wsRef.current) stopCamera(); };

      // 每 FRAME_INTERVAL ms 截帧发送
      const canvas = document.createElement('canvas');
      intervalRef.current = setInterval(() => {
        if (!localVideoRef.current || ws.readyState !== WebSocket.OPEN) return;
        const video = localVideoRef.current;
        canvas.width = video.videoWidth || 320;
        canvas.height = video.videoHeight || 240;
        canvas.getContext('2d').drawImage(video, 0, 0);
        const b64 = canvas.toDataURL('image/jpeg', 0.7).split(',')[1];
        ws.send(JSON.stringify({ type: 'frame', data: b64, model }));
      }, FRAME_INTERVAL);

      // FPS 统计
      fpsTimerRef.current = setInterval(() => {
        setFps(fpsCountRef.current);
        fpsCountRef.current = 0;
      }, 1000);

      setRunning(true);
    } catch (err) {
      setError(`摄像头启动失败：${err.message}`);
    }
  }

  return (
    <Layout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">摄像头实时检测 ⭐</h2>
          <div className="flex items-center gap-3">
            {running && (
              <span className="text-xs bg-green-600/30 text-green-400 px-3 py-1 rounded-full font-mono">
                {fps} FPS
              </span>
            )}
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              disabled={running}
              className="bg-gray-800 border border-gray-700 text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-green-500 disabled:opacity-50"
            >
              {MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <button
              onClick={running ? stopCamera : startCamera}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
                running
                  ? 'bg-red-600 hover:bg-red-500 text-white'
                  : 'bg-green-600 hover:bg-green-500 text-white'
              }`}
            >
              {running ? '停止' : '开始'}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-500/20 border border-red-500/40 rounded-lg text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* 双画面 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <div className="px-4 py-2 border-b border-gray-800 text-xs text-gray-400">原始画面</div>
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className="w-full aspect-video object-cover bg-black"
            />
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <div className="px-4 py-2 border-b border-gray-800 text-xs text-gray-400">YOLO 标注画面</div>
            <img
              ref={annotatedRef}
              alt="annotated"
              className="w-full aspect-video object-cover bg-black"
            />
          </div>
        </div>

        {/* 实时目标列表 */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-white">实时检测目标</span>
            <span className="text-xs text-gray-500">{detections.length} 个</span>
          </div>
          {detections.length === 0 ? (
            <p className="text-gray-600 text-sm">{running ? '等待检测结果...' : '启动摄像头后显示'}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {detections.map((d, i) => (
                <div key={i} className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-1.5">
                  <span className="text-sm text-white">{d.label}</span>
                  <span className="text-xs text-green-400 font-mono">{(d.confidence * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
