// Firestore 'items' 컬렉션 읽기/쓰기. 문서 하나 = 구매 항목 하나 (문서 ID = item.id)
import { collection, deleteDoc, doc, onSnapshot, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from './firebase';
import { normalizeItem } from './items';

const COLLECTION = 'items';

// 목록이 바뀔 때마다(내가 고치든 다른 사람이 고치든) onChange가 호출됨. 반환값은 구독 해제 함수
export function subscribeItems(onChange, onError) {
  return onSnapshot(
    collection(db, COLLECTION),
    (snap) => onChange(snap.docs.map((d) => normalizeItem({ ...d.data(), id: d.id })).filter(Boolean)),
    onError
  );
}

export function saveItem(item) {
  const { id, ...data } = item;
  return setDoc(doc(db, COLLECTION, id), data);
}

export function setDone(id, done) {
  return updateDoc(doc(db, COLLECTION, id), { done });
}

export function removeItem(id) {
  return deleteDoc(doc(db, COLLECTION, id));
}

// 여러 항목을 한 번에 저장 (같은 ID는 덮어씀). Firestore 배치 한도(500) 때문에 나눠서 저장
export async function saveMany(items) {
  for (let i = 0; i < items.length; i += 400) {
    const batch = writeBatch(db);
    for (const { id, ...data } of items.slice(i, i + 400)) {
      batch.set(doc(db, COLLECTION, id), data);
    }
    await batch.commit();
  }
}
