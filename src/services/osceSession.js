import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebaseClient.js';

const STORAGE_KEY = 'osce_simulador_student_v1';

export function getSavedStudentProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSavedStudentProfile() {
  localStorage.removeItem(STORAGE_KEY);
}

export function mapAvatarGenderToSexo(avatarGender) {
  if (avatarGender === 'female') return 'feminino';
  if (avatarGender === 'male') return 'masculino';
  return 'nao_informado';
}

export async function registerStudentAccessLog({
  name,
  titleStyle,
  avatarGender,
  sexo,
}) {
  const cleanName = name.trim();
  const existing = getSavedStudentProfile();
  const sessionId = existing?.sessionId || crypto.randomUUID();
  const resolvedSexo = sexo || mapAvatarGenderToSexo(avatarGender);

  const profileData = {
    sessionId,
    name: cleanName,
    titleStyle: titleStyle === 'Dra.' ? 'Dra.' : 'Dr.',
    avatarGender: avatarGender === 'female' ? 'female' : 'male',
    sexo: resolvedSexo,
    registeredAtLocal: new Date().toISOString(),
  };

  await addDoc(collection(db, 'acessos_osce'), {
    sessionId,
    nome: cleanName,
    titulo: profileData.titleStyle,
    sexo: profileData.sexo,
    avatarGender: profileData.avatarGender,
    origem: 'simulador_osce_3d',
    criadoEm: serverTimestamp(),
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(profileData));
  return profileData;
}