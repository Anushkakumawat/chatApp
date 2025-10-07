import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../components/Auth/Login";
import Register from "../components/Auth/Register";
import FriendSystem from "../components/FriendSystem";
import { useAuth } from "../components/Auth/AuthContext";
import ChatPage from "../components/Chat/chatwindow";
import GroupList from "../components/GroupList";

function RoutePage() {
  const { currentUser, setCurrentUser } = useAuth();

  // Protected route wrapper
  const ProtectedRoute = ({ children }) => {
    if (!currentUser) {
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  // Redirect authenticated users away from auth pages
  const AuthRoute = ({ children }) => {
    if (currentUser) {
      return <Navigate to="/chats" replace />; // ✅ redirect to chats
    }
    return children;
  };

  return (
    <Routes>
      {/* ✅ Redirect root ("/") to chats */}
      <Route path="/" element={<Navigate to="/chats" replace />} />

      {/* Auth routes */}
      <Route
        path="/login"
        element={
          <AuthRoute>
            <Login setCurrentUser={setCurrentUser} />
          </AuthRoute>
        }
      />
      <Route
        path="/register"
        element={
          <AuthRoute>
            <Register />
          </AuthRoute>
        }
      />

      {/* Protected FriendSystem routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <FriendSystem />
          </ProtectedRoute>
        }
      >
        <Route path="chats" element={<div />} />
        <Route path="groups" element={<GroupList />} />
        <Route path="contacts" element={<div />} />
        <Route path="requests" element={<div />} />
        <Route path="create-group" element={<div />} />
      </Route>

      {/* Chat route */}
      <Route
        path="/chat/:friendId"
        element={
          <ProtectedRoute>
            {currentUser ? (
              <ChatPage userId={currentUser._id} />
            ) : (
              <Navigate to="/login" replace />
            )}
          </ProtectedRoute>
        }
      />

      {/* Catch-all */}
      <Route path="*" element={<h1>404 - Page Not Found</h1>} />
    </Routes>
  );
}

export default RoutePage;
