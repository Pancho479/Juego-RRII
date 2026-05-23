import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, addDoc, serverTimestamp, doc, updateDoc, getDocs, query, orderBy, deleteDoc } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth();

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function submitRegistration(firstName: string, lastName: string, email: string) {
  try {
    const data: any = {
      firstName,
      lastName,
      createdAt: serverTimestamp()
    };
    if (email.trim()) {
      data.email = email.trim();
    }
    
    const docRef = await addDoc(collection(db, 'registrations'), data);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'registrations');
    throw error;
  }
}

export async function clearLeaderboard() {
  try {
    const snapshot = await getDocs(collection(db, 'registrations'));
    const deletePromises = snapshot.docs.map(d => deleteDoc(doc(db, 'registrations', d.id)));
    await Promise.all(deletePromises);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'registrations');
  }
}

export async function saveResult(userId: string, difficulty: 'easy' | 'hard', isCorrect: boolean) {
  try {
    const userRef = doc(db, 'registrations', userId);
    await updateDoc(userRef, {
      difficulty,
      isCorrect,
      playedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `registrations/${userId}`);
  }
}

export async function fetchLeaderboard() {
  try {
    const q = query(collection(db, 'registrations'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const results = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as any[];
    return results;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'registrations');
    return [];
  }
}
