// src/context/AuthContext.jsx
import React, { createContext, useState, useEffect, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkLoggedIn = async () => {
      try {
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/Auth/user/me`, {
          withCredentials: true,
        });
        setUser(data);
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    
    checkLoggedIn();
  }, []);

  const login = async (email, parola) => {
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/Auth/login`, { email, parola }, {
        withCredentials: true,
      });
            const { data: userData } = await axios.get(`${import.meta.env.VITE_API_URL}/Auth/user/me`, {
        withCredentials: true,
      });
      setUser(userData);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => { 
    setUser(null);
    axios.post(`${import.meta.env.VITE_API_URL}/Auth/logout`, {}, { withCredentials: true });
  }

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};


export const useAuth = () => {
  return useContext(AuthContext);
};