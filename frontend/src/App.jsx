import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Applications from './pages/Applications';
import AddJob from './pages/AddJob';
import EditJob from './pages/EditJob';
import Transactions from './pages/Transactions';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Interviews from './pages/Interviews';
import FollowUps from './pages/FollowUps';
import Kanban from './pages/Kanban';
import JobDetails from './pages/JobDetails';
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <div className="min-h-screen bg-gray-50">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            <Route path="/" element={
              <ProtectedRoute><Navbar /><Dashboard /></ProtectedRoute>
            } />
            <Route path="/applications" element={
              <ProtectedRoute><Navbar /><Applications /></ProtectedRoute>
            } />
            <Route path="/add" element={
              <ProtectedRoute><Navbar /><AddJob /></ProtectedRoute>
            } />
            <Route path="/edit/:id" element={
              <ProtectedRoute><Navbar /><EditJob /></ProtectedRoute>
            } />
            <Route path="/transactions" element={
              <ProtectedRoute><Navbar /><Transactions /></ProtectedRoute>
            } />
            <Route path="/jobs/:id" element={<JobDetails />} />
            <Route path="/interviews" element={
  <ProtectedRoute><Navbar /><Interviews /></ProtectedRoute>
} />
<Route
  path="/followups"
  element={
    <ProtectedRoute>
      <Navbar />
      <FollowUps />
    </ProtectedRoute>
  }
/>
<Route
  path="/kanban"
  element={
    <ProtectedRoute>
      <Navbar />
      <Kanban />
    </ProtectedRoute>
  }
/>
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
