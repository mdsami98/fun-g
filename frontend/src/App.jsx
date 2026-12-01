import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { UserLayout } from './pages/user/UserLayout';
import { Home } from './pages/user/Home';
import { Settings } from './pages/user/Settings';
import { Activity } from './pages/user/Activity';
import { AviatorGame } from './pages/user/AviatorGame';
import { GamesPage } from './pages/user/GamesPage';
import { WalletPage } from './pages/user/WalletPage';
import { PlaceholderPage } from './pages/user/PlaceholderPage';
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AgencyLogin } from './pages/agency/AgencyLogin';
import { AgencyLayout } from './pages/agency/AgencyLayout';
import { AgencyDashboard } from './pages/agency/AgencyDashboard';
import { AgencyProfile } from './pages/agency/AgencyProfile';
import { AgencySettings } from './pages/agency/AgencySettings';
import { AgencyDeposits } from './pages/agency/AgencyDeposits';
import { AgencyWithdrawals } from './pages/agency/AgencyWithdrawals';
import { AgencyUsers } from './pages/agency/AgencyUsers';
import { AgencySupportChat } from './pages/agency/AgencySupportChat';
import { AgencyPromoCodes } from './pages/agency/AgencyPromoCodes';
import { AgencyRewardCards } from './pages/agency/AgencyRewardCards';
import { CrashChartPreview } from './pages/dev/CrashChartPreview';
import { AviatorDevPreview } from './pages/dev/AviatorDevPreview';


import { ReferralsPage } from './pages/user/ReferralsPage';
import { VipClubPage } from './pages/user/VipClubPage';


function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/crash-chart" element={<CrashChartPreview />} />
          <Route path="/aviator-preview" element={<AviatorDevPreview />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<UserLayout />}>
            <Route index element={<Home />} />
            <Route path="games" element={<GamesPage />} />
            <Route
              path="activity"
              element={
                <ProtectedRoute roles={['user']}>
                  <Activity />
                </ProtectedRoute>
              }
            />
            <Route
              path="wallet"
              element={
                <ProtectedRoute roles={['user']}>
                  <WalletPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="account"
              element={
                <ProtectedRoute roles={['user']}>
                  <Settings />
                </ProtectedRoute>
              }
            />
            <Route
              path="referrals"
              element={
                <ProtectedRoute roles={['user']}>
                  <ReferralsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="vip"
              element={
                <ProtectedRoute roles={['user']}>
                  <VipClubPage />
                </ProtectedRoute>
              }
            />

            <Route path="settings" element={<Navigate to="/account" replace />} />
          </Route>

          <Route path="/aviator/crash" element={<AviatorGame />} />
          <Route path="/aviator" element={<Navigate to="/aviator/crash" replace />} />

          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['super_admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="/agency/login" element={<AgencyLogin />} />
          <Route
            path="/agency"
            element={
              <ProtectedRoute roles={['agency_admin', 'super_admin']}>
                <AgencyLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AgencyDashboard />} />
            <Route path="support" element={<AgencySupportChat />} />
            <Route path="promo-codes" element={<AgencyPromoCodes />} />
            <Route path="rewards" element={<AgencyRewardCards />} />
            <Route path="users" element={<AgencyUsers />} />


            <Route path="deposits" element={<AgencyDeposits />} />
            <Route path="withdrawals" element={<AgencyWithdrawals />} />
            <Route path="settings" element={<AgencySettings />} />
            <Route path="profile" element={<AgencyProfile />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
