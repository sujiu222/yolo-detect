import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home';
import ImageDetect from './pages/ImageDetect';
import VideoDetect from './pages/VideoDetect';
import CameraDetect from './pages/CameraDetect';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<PrivateRoute><Home /></PrivateRoute>} />
        <Route path="/image-detect" element={<PrivateRoute><ImageDetect /></PrivateRoute>} />
        <Route path="/video-detect" element={<PrivateRoute><VideoDetect /></PrivateRoute>} />
        <Route path="/camera-detect" element={<PrivateRoute><CameraDetect /></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
