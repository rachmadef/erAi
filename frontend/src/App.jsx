import { useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Chat from './pages/Chat.jsx';

export default function App() {
  // MVP: simpan token di memori (login ulang setelah reload/tutup aplikasi)
  const [auth, setAuth] = useState({ token: null, user: null });

  const handleAuth = (token, user) => setAuth({ token, user });
  const handleLogout = () => setAuth({ token: null, user: null });

  const isAuthenticated = Boolean(auth.token && auth.user);

  return (
    <HashRouter>
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/" replace />
            ) : (
              <Login onAuth={handleAuth} />
            )
          }
        />
        <Route
          path="/register"
          element={
            isAuthenticated ? (
              <Navigate to="/" replace />
            ) : (
              <Register onAuth={handleAuth} />
            )
          }
        />
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Chat
                token={auth.token}
                user={auth.user}
                onLogout={handleLogout}
                onUnauthorized={handleLogout}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to={isAuthenticated ? '/' : '/login'} replace />} />
      </Routes>
    </HashRouter>
  );
}
