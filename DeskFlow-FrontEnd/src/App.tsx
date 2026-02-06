import { useEffect, useState, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { FloorPlanGrid } from './components/FloorPlanGrid';
import { BookingModal } from './components/BookingModal';
import { TeamBookingModal } from './components/TeamBookingModal';
import { MeetingRoomsPanel } from './components/MeetingRoomsPanel';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { QRScannerPage } from './pages/QRScannerPage';
import { TeamPage } from './pages/TeamPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminDashboard, ManageUsersPage, ManageMapsPage, ManageDesksPage, ManageMeetingRoomsPage } from './pages/admin';
import { useSignalR } from './hooks/useSignalR';
import { useStore } from './store/useStore';
import { mapsApi } from './services/api';
import './index.css';

function FloorPlanPage() {
  const { setCurrentMap, selectedDesk, setSelectedDesk, bookingMode, selectedDesks } = useStore();
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showTeamModal, setShowTeamModal] = useState(false);

  useEffect(() => {
    const loadMaps = async () => {
      setLoading(true);
      setError(null);

      try {
        const storedMapId = localStorage.getItem('deskflow_map_id');

        if (storedMapId && token) {
          const mapData = await mapsApi.getMapDetails(storedMapId);
          setCurrentMap(mapData);
        } else if (!storedMapId) {
          setError('No office map configured. Go to Settings or Admin > Manage Maps to set up your Map.');
        }
      } catch (err: any) {
        console.error('Failed to load map:', err);
        if (err?.response?.status === 404) {
          setError('Office map not found. Please check your Map ID in Settings.');
        } else if (err?.response?.status === 401) {
          setError('Session expired. Please login again.');
        } else {
          setError('Failed to connect to server. Is the backend running?');
        }
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      loadMaps();
    }
  }, [setCurrentMap, token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <svg className="animate-spin h-10 w-10 text-indigo-600 mx-auto mb-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-gray-500">Loading office map...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full p-8">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Setup Required</h3>
          <p className="text-gray-600 mb-6">{error}</p>
          <a
            href="/admin/maps"
            className="inline-block px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Go to Manage Maps
          </a>
        </div>
      </div>
    );
  }

  const mapId = localStorage.getItem('deskflow_map_id') || '';

  return (
    <div className="flex h-full">
      {/* Main Floor Plan Area */}
      <div className="flex-1 overflow-auto">
        <FloorPlanGrid />
      </div>

      {/* Right Sidebar - Meeting Rooms */}
      {mapId && (
        <div className="w-80 border-l border-gray-200 overflow-y-auto bg-gray-50 p-4">
          <MeetingRoomsPanel mapId={mapId} />
        </div>
      )}

      {selectedDesk && bookingMode === 'single' && <BookingModal onClose={() => setSelectedDesk(null)} />}

      {/* Team Booking FAB */}
      {selectedDesks.length > 0 && bookingMode === 'team' && (
        <div className="fixed bottom-8 right-8 z-40 animate-fade-in-up">
          <button
            onClick={() => setShowTeamModal(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-4 rounded-full shadow-lg transition-transform hover:scale-105 font-bold text-lg"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Book {selectedDesks.length} Desks
          </button>
        </div>
      )}

      {showTeamModal && <TeamBookingModal onClose={() => setShowTeamModal(false)} />}
    </div>
  );
}

function AppLayout({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar collapsed={sidebarCollapsed} />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="flex-1 relative overflow-hidden">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="absolute bottom-4 left-4 z-10 w-8 h-8 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-500 hover:text-indigo-600 shadow-sm transition-colors"
          >
            <svg className={`w-4 h-4 transform transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {children}
        </main>
      </div>
    </div>
  );
}

function AuthenticatedApp() {
  useSignalR();

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected Employee Routes */}
      <Route path="/" element={
        <ProtectedRoute>
          <AppLayout><FloorPlanPage /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/bookings" element={
        <ProtectedRoute>
          <AppLayout><MyBookingsPage /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/team" element={
        <ProtectedRoute>
          <AppLayout><TeamPage /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/scanner" element={
        <ProtectedRoute>
          <AppLayout><QRScannerPage /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/settings" element={
        <ProtectedRoute>
          <AppLayout><SettingsPage /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Protected Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute requireAdmin>
          <AppLayout><AdminDashboard /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/users" element={
        <ProtectedRoute requireAdmin>
          <AppLayout><ManageUsersPage /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/maps" element={
        <ProtectedRoute requireAdmin>
          <AppLayout><ManageMapsPage /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/desks" element={
        <ProtectedRoute requireAdmin>
          <AppLayout><ManageDesksPage /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/rooms" element={
        <ProtectedRoute requireAdmin>
          <AppLayout><ManageMeetingRoomsPage /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AuthenticatedApp />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
