import { useEffect, useState } from 'react';
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { auth } from './firebase';

// 현재 로그인한 사용자. 확인이 끝나기 전에는 loading이 true
export function useAuth() {
  const [state, setState] = useState({ user: null, loading: Boolean(auth) });

  useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(auth, (user) => setState({ user, loading: false }));
  }, []);

  return state;
}

export function login() {
  return signInWithPopup(auth, new GoogleAuthProvider());
}

export function logout() {
  return signOut(auth);
}
