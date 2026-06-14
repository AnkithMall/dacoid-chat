import { BrowserRouter, Routes, Route } from "react-router-dom";
import Register from "./pages/auth/Register/Register";
import LogIn from "./pages/auth/LogIn/LogIn";
import FormComponent from "./pages/auth/FormComponent ";
import Layout from "./pages/Layout";
import ChatBots from "./pages/chatbot/ChatBots";
import AgentPage from "./pages/agent/AgentPage";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./components/AuthProvider";
import Team from "./pages/teams/Team";
import Invite from "./pages/teams/Invite";
import { AuthProvider } from "./components/AuthProvider";
import EmbedBot from "./pages/EmbedBot";
import BotSettings from "./pages/customize_bot/BotSettings";
import SettingsPage from "./pages/customize_bot/SettingsPage";
import Home from "./pages/Home";
import MainPage from "./pages/test/MainPage";
import { Toaster } from "@/components/ui/toaster";
import CannedMessages from "./pages/chatbot/CannedMessages";
import LayOut from "./pages/dashboard/LayOut";
import AgentPage2 from "./pages/agent/AgentPage2";
import StarredChat from "./pages/agent/StarredChat";
import CannedMessages2 from "./pages/chatbot/CannedMessages2";
import ChatBotsDuplicate from "./pages/chatbot/ChatBotsDuplicate";
import Preview from "./pages/preview/Preview";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import Teams from "./pages/teams/Teams";
import Settings from "./pages/settings/Settings";
import Overview from "./pages/overview/Overview";
import PrivacyPolicy from "./components/landing-page/PrivacyPolicy";
import TermsOfService from "./components/landing-page/TermsOfService";
import CookiePolicy from "./components/landing-page/CookiePolicy";
import Integrations from "./pages/integrations/Integrations";
import Credits from "./pages/credits/Credits";
import ApiKeys from "./pages/api-keys/ApiKeys";
import Referrals from "./pages/referrals/Referrals";
import FeedbackPage from "./pages/feedback";
import WebhookDashboard from './pages/WebhookDashboard';
import AdminPage from './pages/admin';
import GuidedTour from "./components/GuidedTour";

function App() {
  const { user } = useAuth();
  return (
    <>
      <main className="App h-screen overflow-hidden">
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route
              path="/register"
              element={<FormComponent Form={<Register />} />}
            />
            <Route path="/login" element={<FormComponent Form={<LogIn />} />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route
              path={`/embed/:account_id/:asst_id`}
              element={<EmbedBot />}
            />
            <Route
              path={`/preview/:account_id/:asst_id`}
              element={<Preview />}
            />
            <Route path={`/layout`} element={<LayOut />} />
            <Route path={`/privacy-policy`} element={<PrivacyPolicy/>} />
            <Route path={`/terms-of-service`} element={<TermsOfService/>} />
            <Route path={`/cookies-policy`} element={<CookiePolicy/>} />

            {/* Protected Routes */}
            <Route
              path="/api-keys"
              element={
                <ProtectedRoute>
                  <LayOut Content={<ApiKeys />} pagetitle="API Keys" />
                </ProtectedRoute>
              }
            />

            <Route
              path="/credits"
              element={
                <ProtectedRoute>
                  <LayOut Content={<Credits />} pagetitle="Credits" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/chatbot"
              element={
                <ProtectedRoute>
                  <LayOut
                    Content={<ChatBotsDuplicate />}
                    pagetitle="ChatBots"
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/chat-history"
              element={
                <ProtectedRoute>
                  <LayOut Content={<AgentPage2 />} pagetitle="Chat History" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/starred-chat"
              element={
                <ProtectedRoute>
                  <LayOut Content={<StarredChat />} pagetitle="Starred Chat" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customize"
              element={
                <ProtectedRoute>
                  <Layout Form={<SettingsPage />} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teams"
              element={
                <ProtectedRoute>
                  <LayOut Content={<Teams />} pagetitle="Teams" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/invite"
              element={
                <ProtectedRoute>
                  <LayOut Content={<Invite />} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/canned-messages"
              element={
                <ProtectedRoute>
                  <LayOut
                    Content={<CannedMessages2 />}
                    pagetitle="Canned Messages"
                  />
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<Home />} />

            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <LayOut Content={<Settings />} pagetitle="Settings" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/integrations"
              element={
                <ProtectedRoute>
                  <LayOut Content={<Integrations />} pagetitle="Integrations" />
                </ProtectedRoute>
              }
            />

            <Route
              path="/referrals"
              element={
                <ProtectedRoute>
                  <LayOut Content={<Referrals />} pagetitle="Referrals" />
                </ProtectedRoute>
              }
            />

            <Route
              path="/overview"
              element={
                <ProtectedRoute>
                  <LayOut Content={<Overview />} pagetitle="Overview" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/feedback"
              element={
                <ProtectedRoute>
                  <LayOut Content={<FeedbackPage />} pagetitle="Feedback" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/webhooks"
              element={
                <ProtectedRoute>
                  <LayOut Content={<WebhookDashboard />} pagetitle="Webhook Dashboard" />
                </ProtectedRoute>
              }
            />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </BrowserRouter>
      </main>
      <Toaster />
      {user && <GuidedTour />}
    </>
  );
}

export default App;
