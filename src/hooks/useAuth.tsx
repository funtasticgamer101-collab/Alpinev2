import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut 
} from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { Business, BusinessType } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      
      if (currentUser) {
        // Ensure initial businesses exist for this demo/user
        await ensureInitialBusinesses();
      }
    });
    return unsubscribe;
  }, []);

  const ensureInitialBusinesses = async () => {
    const businesses = [
      {
        id: 'montana-design-co',
        name: 'Montana Design Co',
        type: BusinessType.CREATIVE,
        description: 'Boutique digital design and branding agency inspired by the Rockies.'
      },
      {
        id: 'pintlar-peak-coffee',
        name: 'Pintlar Peak Coffee Co',
        type: BusinessType.RETAIL,
        description: 'Specialty coffee roastery and cafe serving the Pintlar Range region.'
      },
      {
        id: 'threatnet',
        name: 'ThreatNet',
        type: BusinessType.CREATIVE, // Marking as creative for now as it's tech/strategic
        description: 'Next-gen cybersecurity intelligence and network monitoring firm.'
      }
    ];

    for (const biz of businesses) {
      const bizRef = doc(db, 'businesses', biz.id);
      const bizSnap = await getDoc(bizRef);
      if (!bizSnap.exists()) {
        await setDoc(bizRef, biz);
      }
    }
  };

  const signIn = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
