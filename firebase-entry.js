export {initializeApp} from 'firebase/app'
export {initializeAuth, browserSessionPersistence, browserLocalPersistence, setPersistence,
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signOut, sendPasswordResetEmail, connectAuthEmulator} from 'firebase/auth'
export {getFirestore, collection, doc, onSnapshot, writeBatch, connectFirestoreEmulator} from 'firebase/firestore'
