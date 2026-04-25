import { NavLink, useNavigate } from 'react-router-dom';

const navItems = [
  { to: '/', label: '主页', icon: '🏠' },
  { to: '/image-detect', label: '图片检测', icon: '🖼️' },
  { to: '/video-detect', label: '视频检测', icon: '🎬' },
  { to: '/camera-detect', label: '摄像头检测', icon: '📷' },
];

export default function Layout({ children }) {
  const navigate = useNavigate();
  const username = localStorage.getItem('username') || 'User';

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/login', { replace: true });
  }

  return (
    <div className="flex h-screen bg-gray-950 text-white">
      {/* 侧边栏 */}
      <aside className="w-56 flex-shrink-0 bg-gray-900 flex flex-col">
        <div className="px-6 py-5 border-b border-gray-800">
          <span className="text-xl font-bold text-green-400">YOLO</span>
          <span className="text-xl font-bold text-white ml-1">检测平台</span>
        </div>
        <nav className="flex-1 py-4 space-y-1 px-3">
          {navItems.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-green-600 text-white'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <span>{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-gray-800">
          <div className="text-xs text-gray-500 mb-2">当前用户</div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-300 truncate">{username}</span>
            <button
              onClick={handleLogout}
              className="text-xs text-red-400 hover:text-red-300 transition-colors"
            >
              退出
            </button>
          </div>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
