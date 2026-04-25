import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';

export default function Login() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/api/auth/login', {
        username: form.username,
        password: form.password,
      });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('username', res.data.username);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || '登录失败');
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
      setError('两次密码不一致');
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/auth/register', {
        username: form.username,
        email: form.email,
        password: form.password,
      });
      setTab('login');
      setError('');
      setForm({ ...form, email: '', confirm: '' });
    } catch (err) {
      setError(err.response?.data?.message || '注册失败');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-green-950 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl flex rounded-2xl overflow-hidden shadow-2xl">
        {/* 左侧品牌区 */}
        <div className="hidden md:flex flex-col justify-center flex-1 bg-gradient-to-br from-green-900/60 to-gray-900/80 backdrop-blur p-10 border border-white/10">
          <div className="text-5xl mb-4">🎯</div>
          <h1 className="text-3xl font-bold text-white mb-3">YOLO 目标检测平台</h1>
          <p className="text-gray-300 text-sm leading-relaxed mb-6">
            基于 YOLOv8 的实时目标检测系统，支持图片、视频及摄像头实时检测。
          </p>
          <ul className="space-y-2 text-sm text-gray-400">
            <li className="flex items-center gap-2"><span className="text-green-400">✓</span> 图片目标检测</li>
            <li className="flex items-center gap-2"><span className="text-green-400">✓</span> 视频逐帧检测</li>
            <li className="flex items-center gap-2"><span className="text-green-400">✓</span> 摄像头实时检测</li>
            <li className="flex items-center gap-2"><span className="text-green-400">✓</span> 多模型支持</li>
          </ul>
          <div className="mt-8 p-3 bg-white/5 rounded-lg border border-white/10">
            <p className="text-xs text-gray-400">演示账号</p>
            <p className="text-sm text-green-300 font-mono mt-1">demo / demo123</p>
          </div>
        </div>

        {/* 右侧登录/注册 */}
        <div className="flex-1 bg-gray-900/90 backdrop-blur p-8 flex flex-col justify-center">
          <div className="flex mb-6 bg-gray-800 rounded-lg p-1">
            {['login', 'register'].map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(''); }}
                className={`flex-1 py-2 text-sm rounded-md transition-colors font-medium ${
                  tab === t ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {t === 'login' ? '登录' : '注册'}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 px-4 py-2 bg-red-500/20 border border-red-500/40 rounded-lg text-red-300 text-sm">
              {error}
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">用户名</label>
                <input
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="请输入用户名"
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">密码</label>
                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="请输入密码"
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500 transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
              >
                {loading ? '登录中...' : '登录'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">用户名</label>
                <input
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="请输入用户名"
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">邮箱</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="请输入邮箱"
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">密码</label>
                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="请输入密码"
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">确认密码</label>
                <input
                  name="confirm"
                  type="password"
                  value={form.confirm}
                  onChange={handleChange}
                  placeholder="请再次输入密码"
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500 transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
              >
                {loading ? '注册中...' : '注册'}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-gray-500">
            演示账号：<span className="text-green-400 font-mono">demo / demo123</span>
          </p>
        </div>
      </div>
    </div>
  );
}
