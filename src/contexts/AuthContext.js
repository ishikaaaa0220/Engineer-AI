import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedAuth = localStorage.getItem('isAuthenticated');
    const storedUser = localStorage.getItem('user');
    
    if (storedAuth === 'true' && storedUser) {
      setIsAuthenticated(true);
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  // Check if user exists in localStorage
  const checkUserExists = (email) => {
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    return users[email] || null;
  };

  // Store user with immutable password
  const storeUser = (email, password) => {
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    
    // Check if user already exists (password immutability)
    if (users[email]) {
      throw new Error('User already exists. Password cannot be changed for this email.');
    }
    
    users[email] = {
      email,
      password, // In production, this should be hashed
      createdAt: new Date().toISOString(),
      passwordImmutable: true
    };
    
    localStorage.setItem('users', JSON.stringify(users));
    return users[email];
  };

  const login = (email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!email || !password) {
          reject(new Error('Please provide both email and password'));
          return;
        }

        // Check if user exists and validate password
        const existingUser = checkUserExists(email);
        
        if (existingUser) {
          // User exists - must use the exact same password
          if (existingUser.password === password) {
            const userData = { 
              email, 
              createdAt: existingUser.createdAt,
              passwordImmutable: existingUser.passwordImmutable,
              isRegisteredUser: true
            };
            setIsAuthenticated(true);
            setUser(userData);
            localStorage.setItem('isAuthenticated', 'true');
            localStorage.setItem('user', JSON.stringify(userData));
            resolve(userData);
          } else {
            // Password doesn't match the registered password
            reject(new Error(`Invalid password. For email "${email}", you must use the exact same password that was originally registered. Password cannot be changed for this email.`));
          }
        } else {
          // User doesn't exist - reject login (force registration first)
          reject(new Error(`No account found for email "${email}". Please register first with your desired password. Once registered, you must use the same password for all future logins.`));
        }
      }, 500);
    });
  };

  const register = (email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!email || !password) {
          reject(new Error('Please provide both email and password'));
          return;
        }

        try {
          const newUser = storeUser(email, password);
          resolve(newUser);
        } catch (error) {
          reject(error);
        }
      }, 300);
    });
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        login,
        logout,
        register,
        isLoading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
