import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';

// Pages
import HomePage from './pages/Home/HomePage';
import EventsPage from './pages/Events/EventsPage';
import EventDetailsPage from './pages/Events/EventDetailsPage';
import CreateEventPage from './pages/Events/CreateEventPage';
import EditEventPage from './pages/Events/EditEventPage';
import MyEventsPage from './pages/Events/MyEventsPage';
import MyInterestsPage from './pages/Events/MyInterestsPage';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import ProfilePage from './pages/Profile/ProfilePage';
import EditProfilePage from './pages/Profile/EditProfilePage';
import MyReviewsPage from './pages/Reviews/MyReviewsPage';
import NotificationsPage from './pages/Notifications/NotificationsPage';
import CategoriesPage from './pages/Categories/CategoriesPage';
import CreateCategoryPage from './pages/Categories/CreateCategoryPage';
import EditCategoryPage from './pages/Categories/EditCategoryPage';

// Protected Route Component
import ProtectedRoute from './components/Auth/ProtectedRoute';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          <Header />
          
          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/events/:id" element={<EventDetailsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              
              {/* Protected Routes */}
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/profile/edit" 
                element={
                  <ProtectedRoute>
                    <EditProfilePage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/create-event" 
                element={
                  <ProtectedRoute>
                    <CreateEventPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/events/:id/edit" 
                element={
                  <ProtectedRoute>
                    <EditEventPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/my-events" 
                element={
                  <ProtectedRoute>
                    <MyEventsPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/my-interests" 
                element={
                  <ProtectedRoute>
                    <MyInterestsPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/my-reviews" 
                element={
                  <ProtectedRoute>
                    <MyReviewsPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/notifications" 
                element={
                  <ProtectedRoute>
                    <NotificationsPage />
                  </ProtectedRoute>
                } 
              />
              
              {/* Categories Routes */}
              <Route 
                path="/categories" 
                element={
                  <ProtectedRoute requiredRole="admin">
                    <CategoriesPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/categories/create" 
                element={
                  <ProtectedRoute requiredRole="admin">
                    <CreateCategoryPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/categories/:id/edit" 
                element={
                  <ProtectedRoute requiredRole="admin">
                    <EditCategoryPage />
                  </ProtectedRoute>
                } 
              />
              
              {/* Fallback Route */}
              <Route path="*" element={<div className="text-center py-20">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                <p className="text-gray-600">Página não encontrada</p>
              </div>} />
            </Routes>
          </main>
          
          <Footer />
        </div>

        {/* Toast Notifications */}
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </AuthProvider>
    </Router>
  );
}

export default App;