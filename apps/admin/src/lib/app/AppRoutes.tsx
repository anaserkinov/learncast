import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "../components/ui/toaster";
import { Toaster as Sonner } from "../components/ui/sonner";
import { TooltipProvider } from "../components/ui/tooltip";
import { useAuth } from "../contexts/AuthContext";
import AudioPlayer from "../components/AudioPlayer";
import Login from "../pages/Login";
import Topics from "../pages/Topics";
import CreateTopic from "../pages/CreateTopic";
import Lessons from "../pages/Lessons";
import CreateLesson from "../pages/CreateLesson";
import Authors from "../pages/Authors";
import CreateAuthor from "../pages/CreateAuthor";
import NotFound from "../pages/NotFound";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }
  
  if (!user) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
}

export const AppRoutes = () => (
  <TooltipProvider>
    <Toaster />
    <Sonner />
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/topics" element={<ProtectedRoute><Topics /></ProtectedRoute>} />
      <Route path="/topics/create" element={<ProtectedRoute><CreateTopic /></ProtectedRoute>} />
      <Route path="/topics/:topicId/edit" element={<ProtectedRoute><CreateTopic /></ProtectedRoute>} />
      <Route path="/lessons" element={<ProtectedRoute><Lessons /></ProtectedRoute>} />
      <Route path="/lessons/create" element={<ProtectedRoute><CreateLesson /></ProtectedRoute>} />
      <Route path="/lessons/:lessonId/edit" element={<ProtectedRoute><CreateLesson /></ProtectedRoute>} />
      <Route path="/authors" element={<ProtectedRoute><Authors /></ProtectedRoute>} />
      <Route path="/authors/create" element={<ProtectedRoute><CreateAuthor /></ProtectedRoute>} />
      <Route path="/authors/:authorId/edit" element={<ProtectedRoute><CreateAuthor /></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    <AudioPlayer />
  </TooltipProvider>
);
