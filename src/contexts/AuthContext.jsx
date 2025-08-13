import React, { createContext, useContext, useState, useEffect } from "react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../config/firebase";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // LOGIN: Auth only, no Firestore read yet
  const login = async (email, password) => {
    return await signInWithEmailAndPassword(auth, email, password);
  };

  // REGISTER: Auth + create user doc
  const register = async (email, password, userData) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const userId = userCredential.user.uid;

    const newUser = {
      ...userData,
      email,
      uid: userId,
      createdAt: new Date().toISOString(),
      leaveBalance: {
        annual: 21,
        sick: 10,
        personal: 5,
      },
    };

    await setDoc(doc(db, "users", userId), newUser);
    setUserProfile(newUser);
    return userCredential;
  };

  const logout = () => {
    return signOut(auth);
  };

  // Handle Auth State Changes + Firestore Read
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        console.log("Auth state ready. UID:", currentUser.uid);
        try {
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));
          if (userDoc.exists()) {
            setUserProfile(userDoc.data());
          } else {
            console.warn("No user profile found in Firestore for UID:", currentUser.uid);
          }
        } catch (err) {
          console.error("Error fetching user profile:", err);
        }
        setUser(currentUser);
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    user,
    userProfile,
    login,
    register,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};
