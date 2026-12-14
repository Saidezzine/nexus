import { Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout.jsx";
import HomePage from "../features/home/HomePage.jsx";
import NavigationPage from "../features/navigation/NavigationPage.jsx";
import AssistantPage from "../features/assistant/AssistantPage.jsx";
import ProfilePage from "../features/profile/ProfilePage.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/navigation" element={<NavigationPage />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
