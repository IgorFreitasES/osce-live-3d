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

function mergeCasesWithInitial(firestoreCases = []) {
  const map = new Map();

  for (const baseCase of INITIAL_CASES) {
    map.set(baseCase.id, baseCase);
  }

  for (const remoteCase of firestoreCases) {
    if (remoteCase?.id) {
      map.set(remoteCase.id, remoteCase);
    }
  }

  return Array.from(map.values());
}

export function subscribeToCases(onUpdate) {
  if (!db) {
    onUpdate(INITIAL_CASES);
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
        onUpdate(mergeCasesWithInitial(remoteList));
      },
      (error) => {
        console.warn('[Firestore subscribeToCases]', error);
        onUpdate(INITIAL_CASES);
      }
    );
  } catch (err) {
    console.warn('[Firestore subscribeToCases init]', err);
    onUpdate(INITIAL_CASES);
    return () => {};
  }
}

export async function saveCaseToFirestore(caseObj, authorEmail = '') {
  const cleanId =
    caseObj.id ||
    `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const payload = {
    ...caseObj,
    id: cleanId,
    updatedAt: Date.now(),
    updatedBy: authorEmail || '',
  };

  if (!db) {
    return payload;
  }

  const docRef = doc(db, COLLECTION_NAME, cleanId);
  await setDoc(docRef, payload, { merge: true });
  return payload;
}

export async function deleteCaseFromFirestore(caseId) {
  if (!caseId) return;
  if (!db) return;

  const docRef = doc(db, COLLECTION_NAME, caseId);
  await deleteDoc(docRef);
}