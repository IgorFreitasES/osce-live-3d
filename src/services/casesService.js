import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebaseClient.js';
import { INITIAL_CASES } from '../data/initialCases.js';

const COLLECTION_NAME = 'osce_cases';
const FALLBACK_STORAGE_KEY = 'osce_firestore_fallback_cases_v1';

const SAFE_INITIAL_CASES = Array.isArray(INITIAL_CASES) ? INITIAL_CASES : [];

function readFallbackCases() {
  try {
    const raw = localStorage.getItem(FALLBACK_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeFallbackCases(cases) {
  try {
    localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(cases));
  } catch (err) {
    console.warn('[casesService fallback write]', err);
  }
}

function mergeCasesWithInitial(firestoreCases = []) {
  const map = new Map();

  for (const baseCase of SAFE_INITIAL_CASES) {
    if (baseCase?.id) {
      map.set(baseCase.id, baseCase);
    }
  }

  for (const remoteCase of firestoreCases) {
    if (remoteCase?.id) {
      map.set(remoteCase.id, remoteCase);
    }
  }

  return Array.from(map.values());
}

export function subscribeToCases(onUpdate) {
  const fallbackList = readFallbackCases();

  if (!db) {
    onUpdate(mergeCasesWithInitial(fallbackList));
    return () => {};
  }

  try {
    const colRef = collection(db, COLLECTION_NAME);
    return onSnapshot(
      colRef,
      (snapshot) => {
        const remoteList = [];
        snapshot.forEach((docSnap) => {
          remoteList.push({
            id: docSnap.id,
            ...docSnap.data(),
          });
        });
        writeFallbackCases(remoteList);
        onUpdate(mergeCasesWithInitial(remoteList));
      },
      (error) => {
        console.warn('[Firestore subscribeToCases]', error);
        onUpdate(mergeCasesWithInitial(readFallbackCases()));
      }
    );
  } catch (err) {
    console.warn('[Firestore subscribeToCases init]', err);
    onUpdate(mergeCasesWithInitial(fallbackList));
    return () => {};
  }
}

export async function saveCaseToFirestore(caseObj, authorEmail = '') {
  const cleanId =
    caseObj?.id ||
    `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const payload = {
    ...caseObj,
    id: cleanId,
    updatedAt: Date.now(),
    updatedBy: authorEmail || '',
  };

  const currentFallback = readFallbackCases().filter((item) => item.id !== cleanId);
  writeFallbackCases([payload, ...currentFallback]);

  if (!db) {
    return payload;
  }

  const docRef = doc(db, COLLECTION_NAME, cleanId);
  await setDoc(docRef, payload, { merge: true });
  return payload;
}

export async function deleteCaseFromFirestore(caseId) {
  if (!caseId) return;

  const filtered = readFallbackCases().filter((item) => item.id !== caseId);
  writeFallbackCases(filtered);

  if (!db) return;

  const docRef = doc(db, COLLECTION_NAME, caseId);
  await deleteDoc(docRef);
}