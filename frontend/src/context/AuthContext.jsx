
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import { getCurrentUser } from '../api/jobApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    () => localStorage.getItem('token')
  );
  const [loading, setLoading] = useState(true);

  // Verify the saved session when the application loads.
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const storedToken = localStorage.getItem('token');

      if (!storedToken) {
        if (active) {
          setUser(null);
          setToken(null);
          setLoading(false);
        }
        return;
      }

      try {
        const response = await getCurrentUser();

        if (!active) return;

        const verifiedUser = response.data.user;

        setUser(verifiedUser);
        setToken(storedToken);

        localStorage.setItem(
          'user',
          JSON.stringify(verifiedUser)
        );
      } catch (error) {
        if (!active) return;

        localStorage.removeItem('token');
        localStorage.removeItem('user');

        setUser(null);
        setToken(null);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  // Handle expired sessions.
  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener(
      'jobtrack:unauthorized',
      handleUnauthorized
    );

    return () => {
      window.removeEventListener(
        'jobtrack:unauthorized',
        handleUnauthorized
      );
    };
  }, []);

  // IMPORTANT: Compatible with your existing Login.jsx
  // and Signup.jsx files.
  const login = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);

    localStorage.setItem(
      'user',
      JSON.stringify(userData)
    );

    localStorage.setItem('token', jwtToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        isAuthenticated: Boolean(user && token),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used inside an AuthProvider'
    );
  }

  return context;
};

export default AuthContext;
