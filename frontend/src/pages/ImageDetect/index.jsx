import { useState, useRef } from 'react';
import Layout from '../../components/Layout';
import api from '../../api';

const MODELS = ['yolov8n', 'yolov8s', 'yolov8m', 'yolo11n'];

export default function ImageDetect() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [model, setModel] = useState('yolov8n');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const inputRef = useRef();

  function handleFile(f) {
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setError('');
  }

  function handleDrop(e) {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f && f.type.startsWith('image/')) handleFile(f);
  }

  async function handleDetect() {
    if (!file) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const form = new FormData();
      form.append('image', file);
      form.append('model', model);
      const res = await api.post('/api/detect/image', form);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || '检测失败，请重试');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="p-8">
        <h2 className="text-xl font-bold text-white mb-6">图片检测</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 左侧：上传区 */}
          <div className="space-y-4">
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => inputRef.current.click()}
              className="border-2 border-dashed border-gray-700 hover:border-green-500 rounded-xl p-8 text-center cursor-pointer transition-colors bg-gray-900/50"
            >
              {preview ? (
                <img src={preview} alt="preview" className="max-h-48 mx-auto rounded-lg object-contain" />
              ) : (
                <>
                  <div className="text-4xl mb-3">🖼️</div>
                  <p className="text-gray-400 text-sm">拖拽图片到此处，或点击选择</p>
                  <p className="text-gray-600 text-xs mt-1">支持 JPG、PNG、WebP</p>
                </>
              )}
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFile(e.target.files[0])}
              />
            </div>

            {/* 模型选择 */}
            <div>
              <label className="block text-sm text-gray-400 mb-2">选择模型</label>
              <div className="grid grid-cols-2 gap-2">
                {MODELS.map((m) => (
                  <button
                    key={m}
                    onClick={() => setModel(m)}
                    className={`py-2 px-3 rounded-lg text-sm font-mono transition-colors ${
                      model === m
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleDetect}
              disabled={!file || loading}
              className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-40 text-white py-3 rounded-xl font-medium transition-colors"
            >
              {loading ? '检测中...' : '开始检测'}
            </button>

            {error && (
              <div className="px-4 py-3 bg-red-500/20 border border-red-500/40 rounded-lg text-red-300 text-sm">
                {error}
              </div>
            )}
          </div>

          {/* 右侧：结果 */}
          <div className="space-y-4">
            {result ? (
              <>
                <div className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800">
                  <img
                    src={`http://localhost:3001${result.result_image}`}
                    alt="result"
                    className="w-full object-contain max-h-64"
                  />
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-white">检测结果</span>
                    <span className="text-xs bg-green-600/30 text-green-400 px-2 py-0.5 rounded-full">
                      共 {result.count} 个目标
                    </span>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {result.detections.length === 0 ? (
                      <p className="text-gray-500 text-sm">未检测到目标</p>
                    ) : (
                      result.detections.map((d, i) => (
                        <div key={i} className="flex items-center justify-between bg-gray-800 rounded-lg px-3 py-2">
                          <span className="text-sm text-white">{d.label}</span>
                          <span className="text-xs text-green-400 font-mono">
                            {(d.confidence * 100).toFixed(1)}%
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
                <a
                  href={`http://localhost:3001${result.result_image}`}
                  download
                  className="block w-full text-center bg-gray-800 hover:bg-gray-700 text-white py-2.5 rounded-xl text-sm transition-colors"
                >
                  下载结果图
                </a>
              </>
            ) : (
              <div className="h-full min-h-48 flex items-center justify-center bg-gray-900/50 border border-gray-800 rounded-xl">
                <p className="text-gray-600 text-sm">检测结果将显示在此处</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
