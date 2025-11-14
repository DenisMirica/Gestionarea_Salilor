import React from "react"
import ReactDOM from "react-dom/client"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import Login from "./pages/Login"
import Dashboard from "./pages/Dashboard"
import RezervareSala from "./pages/RezervareSala";
import Rooms from "./pages/Rooms"
import MyReservations from "./pages/MyReservations"
import Profile from "./pages/Profile"
import AdminUsers from "./pages/AdminUsers"
import CreareSali from "./pages/CreareSali"
import ProtectedRoute from "./components/ProtectedRoute"
import DisplaySali from "./pages/DisplaySali"
import { AuthProvider } from "../context/authcontext"
import "./index.css"
import Register from "./pages/Register"


ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/rooms" element={<ProtectedRoute><Rooms /></ProtectedRoute>} />
          <Route path="/my-reservations" element={<ProtectedRoute><MyReservations /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute><AdminUsers /></ProtectedRoute>} />
          <Route path="/createSala" element={<ProtectedRoute><CreareSali /></ProtectedRoute>} />
          <Route path="/Sali" element={<ProtectedRoute><DisplaySali/></ProtectedRoute>}/>
          <Route path="/rezervare/:id" element={<ProtectedRoute><RezervareSala /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
)