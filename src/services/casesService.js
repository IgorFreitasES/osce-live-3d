import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebaseClient.js';
import { INITIAL_CASES } from '../data/initialCases.js';

const CASES_COLLECTION = 'osce_cases';

export function subscribeToCases(onNext, onError) {
  if (!db) {
    onNext(INITIAL_CASES);
    return () => {};
  }

  const colRef = collection(db, CASES_COLLECTION);

  return onSnapshot(
    colRef,
    (snapshot) => {
      if (snapshot.empty) {
        onNext(INITIAL_CASES);
        return;
      }

      const remoteCases = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      const initialIds = new Set(INITIAL_CASES.map((c) => c.id));
      const initialFirst = INITIAL_CASES.map(
        (base) => remoteCases.find((r) => r.id === base.id) || base
      );
      const customCases = remoteCases
        .filter((r) => !initialIds.has(r.id))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

      onNext([...initialFirst, ...customCases]);
    },
    (err) => {
      console.warn('[Firestore osce_cases] Erro ao ler casos:', err);
      onError?.(err);
      onNext(INITIAL_CASES);
    }
  );
}

export async function saveCaseToFirestore(caseData, userEmail = '') {
  const slugBase = caseData.id || caseData.title || `caso-${Date.now()}`;
  const cleanId =
    String(slugBase)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || `caso-${Date.now()}`;

  const normalizedCase = {
    ...caseData,
    id: cleanId,
    durationSeconds: Number(caseData.durationSeconds) || 420,
    scenario: caseData.scenario === 'enfermaria' ? 'enfermaria' : 'consultorio',
  };

  if (!db) {
    return normalizedCase;
  }

  await setDoc(
    doc(db, CASES_COLLECTION, cleanId),
    {
      ...normalizedCase,
      updatedBy: userEmail || null,
      updatedAt: serverTimestamp(),
      createdAt: caseData.createdAt || serverTimestamp(),
    },
    { merge: true }
  );

  return normalizedCase;
}

export async function deleteCaseFromFirestore(caseId) {
  if (!db || !caseId) return;
  await deleteDoc(doc(db, CASES_COLLECTION, caseId));
}