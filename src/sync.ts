import { collection, doc, getDocFromServer, getDocsFromServer, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { getReports, markSynced, saveFromServer } from './db';
import { firestore } from './firebase';
import { LocalReport, Report, User } from './types';

function withTimeout<T>(task: Promise<T>) {
  return Promise.race([
    task,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 15000)),
  ]);
}

async function push(local: LocalReport, user: User) {
  const { isNew, statusChanged, ...report } = local;
  const ref = doc(firestore, 'reports', report.id);

  if (isNew && report.userId === user.uid) {
    try {
      await withTimeout(setDoc(ref, report));
    } catch (error) {
      // The server may already have it from an earlier attempt
      if (!(await withTimeout(getDocFromServer(ref))).exists()) throw error;
    }
  } else if (statusChanged && user.isAdmin) {
    await withTimeout(updateDoc(ref, { status: report.status, updatedAt: report.updatedAt }));
  } else {
    return;
  }
  markSynced(report.id);
}

export async function syncReports(user: User) {
  for (const report of getReports(user)) {
    if (report.isNew || report.statusChanged) {
      await push(report, user).catch((error) => console.warn('Not synced yet', report.id, error));
    }
  }

  const reports = collection(firestore, 'reports');
  const request = user.isAdmin ? reports : query(reports, where('userId', '==', user.uid));
  const snapshot = await withTimeout(getDocsFromServer(request));
  snapshot.forEach((item) => saveFromServer(item.data() as Report));
}
