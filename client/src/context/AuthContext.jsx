import { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../api";
import { getToken, SIGNED_OUT_EVENT } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // On page load, if we still have a token, ask the server who it belongs to.
  useEffect(() => {
    async function loadUser() {
      if (getToken()) {
        try {
          const currentUser = await authApi.getCurrentUser();
          setUser(currentUser);
        } catch {
          setUser(null);
        }
      }
      setReady(true);
    }

    loadUser();
  }, []);

  // The session ran out while they were on the page.
  useEffect(() => {
    const onSignedOut = () => setUser(null);
    window.addEventListener(SIGNED_OUT_EVENT, onSignedOut);
    return () => window.removeEventListener(SIGNED_OUT_EVENT, onSignedOut);
  }, []);

  async function signIn(email, password) {
    const loggedInUser = await authApi.login(email, password);
    setUser(loggedInUser);
    return loggedInUser;
  }

  async function signUp(name, email, password) {
    const newUser = await authApi.register(name, email, password);
    setUser(newUser);
    return newUser;
  }

  function signOut() {
    authApi.logout();
    setUser(null);
  }

  async function updateName(name) {
    setUser(await authApi.updateName(name));
  }

  const isAdmin = user?.role === "admin";

  return (
    <AuthContext.Provider
      value={{ user, ready, isAdmin, signIn, signUp, signOut, updateName }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
