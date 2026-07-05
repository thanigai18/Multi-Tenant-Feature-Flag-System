import React, { createContext, useState, useEffect } from 'react';
import authService from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('auth_token') || '');
  const [role, setRole] = useState(localStorage.getItem('auth_role') || '');
  const [orgSlug, setOrgSlug] = useState(localStorage.getItem('auth_org_slug') || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Attempt to parse user session on mount
    const savedEmail = localStorage.getItem('auth_email');
    if (token && role) {
      setUser({
        email: savedEmail,
        role,
        orgSlug
      });
    }
    setLoading(false);
  }, [token, role, orgSlug]);

  const login = async (email, password, slug) => {
    const data = await authService.login(email, password, slug);
    localStorage.setItem('auth_token', data.token);
    localStorage.setItem('auth_role', data.user.role);
    localStorage.setItem('auth_org_slug', slug);
    localStorage.setItem('auth_email', data.user.email);
    
    setToken(data.token);
    setRole(data.user.role);
    setOrgSlug(slug);
    setUser({
      email: data.user.email,
      role: data.user.role,
      orgSlug: slug
    });
    return data;
  };

  const signup = async (email, password, slug) => {
    const data = await authService.register(email, password, slug);
    localStorage.setItem('auth_token', data.token);
    localStorage.setItem('auth_role', data.user.role);
    localStorage.setItem('auth_org_slug', slug);
    localStorage.setItem('auth_email', data.user.email);

    setToken(data.token);
    setRole(data.user.role);
    setOrgSlug(slug);
    setUser({
      email: data.user.email,
      role: data.user.role,
      orgSlug: slug
    });
    return data;
  };

  const superLogin = async (email, password) => {
    const data = await authService.superLogin(email, password);
    localStorage.setItem('auth_token', data.token);
    localStorage.setItem('auth_role', data.role);
    localStorage.setItem('auth_org_slug', '');
    localStorage.setItem('auth_email', email);

    setToken(data.token);
    setRole(data.role);
    setOrgSlug('');
    setUser({
      email,
      role: data.role,
      orgSlug: ''
    });
    return data;
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_role');
    localStorage.removeItem('auth_org_slug');
    localStorage.removeItem('auth_email');
    localStorage.removeItem('super_admin_token'); // Clean old legacy storage values
    localStorage.removeItem('org_admin_token');
    
    setToken('');
    setRole('');
    setOrgSlug('');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, role, orgSlug, loading, login, signup, superLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
