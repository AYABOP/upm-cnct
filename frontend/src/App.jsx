import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import SplashPage from "./pages/SplashPage";
import LandingPage from "./pages/LandingPage";
import AboutPage from "./pages/AboutPage";
import AdmissionsPage from "./pages/AdmissionsPage";
import CampusPage from "./pages/CampusPage";
import ContactPage from "./pages/ContactPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import RolePortalPage from "./pages/RolePortalPage";
import RoleSpacePage from "./pages/RoleSpacePage";
import FeatureDetailPage from "./pages/FeatureDetailPage";
import ListingsPage from "./pages/ListingsPage";
import PollsPage from "./pages/PollsPage";
import PollComposerPage from "./pages/PollComposerPage";
import MessagesPage from "./pages/MessagesPage";
import ChatPage from "./pages/ChatPage";
import StudiesDirectoryPage from "./pages/StudiesDirectoryPage";
import ProfilePage from "./pages/ProfilePage";
import NewGroupPage from "./pages/NewGroupPage";
import NewsPage from "./pages/NewsPage";
import EventsPage from "./pages/EventsPage";
import CalendarPage from "./pages/CalendarPage";
import NotificationsPage from "./pages/NotificationsPage";
import SettingsPage from "./pages/SettingsPage";
import ListingComposerPage from "./pages/ListingComposerPage";
import ListingDetailPage from "./pages/ListingDetailPage";
import DashboardRouterPage from "./pages/DashboardRouterPage";
import PasswordSetupPage from "./pages/PasswordSetupPage";

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<SplashPage />} />
        <Route path="/welcome" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/programmes" element={<Navigate to="/welcome#programmes" replace />} />
        <Route path="/admissions" element={<AdmissionsPage />} />
        <Route path="/campus" element={<CampusPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/addmisions" element={<Navigate to="/admissions" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/login/:roleSlug" element={<Navigate to="/login" replace />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/premiere-connexion" element={<PasswordSetupPage mode="change" />} />
        <Route path="/activation-compte" element={<PasswordSetupPage mode="activate" />} />
        <Route path="/mot-de-passe-oublie" element={<PasswordSetupPage mode="recover" />} />
        <Route path="/roles/:roleSlug" element={<RolePortalPage />} />
        <Route path="/roles/:roleSlug/features/:featureSlug" element={<FeatureDetailPage />} />
        <Route path="/espace/:roleSlug" element={<RoleSpacePage />} />
        <Route path="/community/:listingType" element={<ListingsPage />} />
        <Route path="/community/:listingType/new" element={<ListingComposerPage />} />
        <Route path="/community/:listingType/:itemId" element={<ListingDetailPage />} />
        <Route path="/community/sondages" element={<PollsPage />} />
        <Route path="/community/sondages/new" element={<PollComposerPage />} />
        <Route path="/community/messages" element={<MessagesPage />} />
        <Route path="/community/messages/chat/:chatId" element={<ChatPage />} />
        <Route path="/community/groups/new" element={<NewGroupPage />} />
        <Route path="/studies/directory" element={<StudiesDirectoryPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route
          path="/dashboard/:audience"
          element={
            <ProtectedRoute>
              <DashboardRouterPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/:audience/:section"
          element={
            <ProtectedRoute>
              <DashboardRouterPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/:audience/:section/:subsection"
          element={
            <ProtectedRoute>
              <DashboardRouterPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
