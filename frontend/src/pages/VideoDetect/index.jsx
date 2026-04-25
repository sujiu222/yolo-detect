import { useState, useRef } from 'react';
import Layout from '../../components/Layout';

const MODELS = ['yolov8n', 'yolov8s', 'yolov8m', 'yolo11n'];

export default function VideoDetect() {
  const [file, setFile] = useState(null);
  const [model, setModel] = useState('yolov8n');
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('idle'); // idle | uploading | processing | done | error
  const [resultVideo, setResultVideo] = useState(null);
  const [frameCount, setFrameCount] = useState(null);
  const [error, setError] = useState('');
  const inputRef = useRef();

  function handleFile(f) {
    if (!f) return;
    setFile(f);
    setResultVideo(null);
    setError('');
    setProgress(0);
    setStatus('idle');
  }

  function handleDrop(e) {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }

  async function handleDetect() {
    if (!file) return;
    setStatus('uploading');
    setError('');
    setProgress(0);
    setResultVideo(null);

    const token = localStorage.getItem('token');
    const form = new FormData();
    form.append('video', file);
    form.append('model', model);

    try {
      const response = await fetch('http://localhost:3001/api/detect/video', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || '上传失败');
      }

      setStatus('processing');
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop();

        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          try {
            const data = JSON.parse(line.slice(5).trim());
            if (data.progress !== undefined) setProgress(data.progress);
            if (data.frame_count) setFrameCount(data.frame_count);
            if (data.done) {
              setResultVideo(data.result_video);
              setStatus('done');
            }
            if (data.error) {
              setError(data.error);
              setStatus('error');
            }
          } catch {
            // 忽略非 JSON
          }
        }
      }
    } catch (err) {
      setError(err.message || '检测失败');
      setStatus('error');
    }
  }

  return (
    <Layout>
      <div className="p-8">
        <h2 className="text-xl font-bold text-white mb-6">视频检测</h2>
        <div className="space-y-6 max-w-2xl">
          {/* 上传区 */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => inputRef.current.click()}
            className="border-2 border-dashed border-gray-700 hover:border-green-500 rounded-xl p-10 text-center cursor-pointer transition-colors bg-gray-900/50"
          >
            {file ? (
              <div>
                <div className="text-3xl mb-2">🎬</div>
                <p className="text-white text-sm font-medium">{file.name}</p>
                <p className="text-gray-500 text-xs mt-1">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
              </div>
            ) : (
              <>
                <div className="text-4xl mb-3">🎬</div>
                <p className="text-gray-400 text-sm">拖拽视频到此处，或点击选择</p>
                <p className="text-gray-600 text-xs mt-1">支持 MP4、AVI、MOV</p>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files[0])}
            />
          </div>

          {/* 模型选择 */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">选择模型</label>
            <div className="grid grid-cols-4 gap-2">
              {MODELS.map((m) => (
                <button
                  key={m}
                  onClick={() => setModel(m)}
                  className={`py-2 px-2 rounded-lg text-xs font-mono transition-colors ${
                    model === m ? 'bg-green-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleDetect}
            disabled={!file || status === 'uploading' || status === 'processing'}
            className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-40 text-white py-3 rounded-xl font-medium transition-colors"
          >
            {status === 'uploading' ? '上传中...' : status === 'processing' ? '检测中...' : '开始检测'}
          </button>

          {/* 进度条 */}
          {(status === 'uploading' || status === 'processing') && (
            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>{status === 'uploading' ? '上传中' : '处理中'}</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {error && (
            <div className="px-4 py-3 bg-red-500/20 border border-red-500/40 rounded-lg text-red-300 text-sm">
              {error}
            </div>
          )}

          {/* 结果 */}
          {status === 'done' && resultVideo && (
            <div className="space-y-4">
              <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
                <video
                  src={`http://localhost:3001${resultVideo}`}
                  controls
                  className="w-full max-h-64"
                />
              </div>
              {frameCount && (
                <div className="bg-gray-900 border border-gray-800 rounded-xl px-5 py-4 flex items-center gap-4">
                  <span className="text-2xl">📊</span>
                  <div>
                    <div className="text-white font-medium">检测完成</div>
                    <div className="text-xs text-gray-500 mt-0.5">共处理 {frameCount} 帧</div>
                  </div>
                </div>
              )}
              <a
                href={`http://localhost:3001${resultVideo}`}
                download
                className="block w-full text-center bg-gray-800 hover:bg-gray-700 text-white py-2.5 rounded-xl text-sm transition-colors"
              >
                下载结果视频
              </a>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
