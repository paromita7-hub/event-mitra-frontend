import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, ReactNode } from 'react';
import { AuthRole, AuthSessionPayload, adminLoginUser, loginUser } from '../services/authApi';
import { clearAuthSession, loadAuthSession, saveAuthSession } from '../services/authStorage';
import { setAccessToken } from '../services/session';
import { getCurrentUser } from '../services/userApi';

type AuthState = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  role: AuthRole | null;
  isLoading: boolean;
  accessToken: string | null;
  refreshToken: string | null;
};

export type AuthUser = {
  id: string;
  role: AuthRole;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city?: string;
  avatar?: string;
  businessName?: string;
};

type AuthAction =
  | {
      type: 'LOGIN_SUCCESS';
      payload: {
        user: AuthUser;
        role: AuthRole;
        accessToken: string;
        refreshToken: string;
      };
    }
  | { type: 'LOGOUT' }
  | { type: 'SET_USER'; payload: AuthUser }
  | { type: 'SET_LOADING'; payload: boolean };

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  role: null,
  isLoading: true,
  accessToken: null,
  refreshToken: null,
};

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        role: action.payload.role,
        isLoading: false,
        accessToken: action.payload.accessToken,
        refreshToken: action.payload.refreshToken,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        role: null,
        isLoading: false,
        accessToken: null,
        refreshToken: null,
      };
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        role: action.payload.role,
        isLoading: false,
      };
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    default:
      return state;
  }
};

interface AuthContextType extends AuthState {
  login: (email: string, password: string, role: AuthRole) => Promise<{ success: boolean; error?: string }>;
  adminLogin: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  setUser: (user: AuthUser) => void;
  updateUser: (user: AuthUser) => void;
  setAuthSession: (payload: AuthSessionPayload) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const buildAuthUser = useCallback(
    (payload: AuthSessionPayload): AuthUser => ({
      id: payload.user._id,
      role: payload.user.role,
      firstName: payload.user.firstName,
      lastName: payload.user.lastName,
      email: payload.user.email,
      phone: payload.user.phone,
      city: payload.user.city,
      avatar: payload.user.avatar,
      businessName: payload.organizerProfile?.businessName,
    }),
    [],
  );

  const setAuthSession = useCallback(
    (payload: AuthSessionPayload) => {
      const nextUser = buildAuthUser(payload);
      setAccessToken(payload.accessToken);
      void saveAuthSession({
        accessToken: payload.accessToken,
        refreshToken: payload.refreshToken,
        user: nextUser,
      });
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user: nextUser,
          role: payload.user.role,
          accessToken: payload.accessToken,
          refreshToken: payload.refreshToken,
        },
      });
    },
    [buildAuthUser],
  );

  const login = useCallback(
    async (email: string, password: string, role: AuthRole) => {
      dispatch({ type: 'SET_LOADING', payload: true });

      try {
        const response = await loginUser({ email, password, role });
        setAuthSession(response.data);
        return { success: true };
      } catch (error) {
        dispatch({ type: 'SET_LOADING', payload: false });
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Invalid email or password. Please try again.',
        };
      }
    },
    [setAuthSession],
  );

  const adminLogin = useCallback(
    async (email: string, password: string) => {
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const response = await adminLoginUser(email, password);
        setAuthSession(response.data);
        return { success: true };
      } catch (error) {
        dispatch({ type: 'SET_LOADING', payload: false });
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Access denied. Admin only.',
        };
      }
    },
    [setAuthSession],
  );

  const logout = useCallback(() => {
    void clearAuthSession();
    setAccessToken(null);
    dispatch({ type: 'LOGOUT' });
  }, []);

  const setUser = useCallback((user: AuthUser) => {
    dispatch({ type: 'SET_USER', payload: user });
  }, []);

  useEffect(() => {
    let isMounted = true;

    const hydrateSession = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      const stored = await loadAuthSession();
      if (!stored?.accessToken) {
        if (isMounted) dispatch({ type: 'SET_LOADING', payload: false });
        return;
      }

      setAccessToken(stored.accessToken);
      if (isMounted) {
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: {
            user: stored.user,
            role: stored.user.role,
            accessToken: stored.accessToken,
            refreshToken: stored.refreshToken,
          },
        });
      }

      try {
        const data = await getCurrentUser();
        if (!isMounted) return;
        const refreshedUser: AuthUser = {
          id: data.user._id,
          role: data.user.role,
          firstName: data.user.firstName,
          lastName: data.user.lastName,
          email: data.user.email,
          phone: data.user.phone,
          city: data.user.city,
          avatar: data.user.avatar,
          businessName: data.organizerProfile?.businessName,
        };
        dispatch({ type: 'SET_USER', payload: refreshedUser });
      } catch {
        if (isMounted) {
          void clearAuthSession();
          setAccessToken(null);
          dispatch({ type: 'LOGOUT' });
        }
      }
    };

    void hydrateSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const contextValue = useMemo(
    () => ({
      ...state,
      login,
      adminLogin,
      logout,
      setUser,
      updateUser: setUser,
      setAuthSession,
    }),
    [state, login, adminLogin, logout, setUser, setAuthSession],
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
