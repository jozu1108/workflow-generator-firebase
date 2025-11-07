import { collection, doc, getDoc, getDocs, setDoc, deleteDoc } from 'firebase/firestore';
import { getSdks } from '@/firebase';
import type { Workflow } from './definitions';

const WORKFLOWS_COLLECTION = 'workflows';

// This function needs to be called within a component to get the firestore instance.
// We'll pass the firestore instance to the other functions.
function getFirestoreInstance() {
  const { firestore } = getSdks();
  return firestore;
}

export async function getWorkflows(): Promise<Workflow[]> {
  const firestore = getFirestoreInstance();
  const workflowsCol = collection(firestore, WORKFLOWS_COLLECTION);
  const snapshot = await getDocs(workflowsCol);
  return snapshot.docs.map(doc => doc.data() as Workflow);
}

export async function saveWorkflow(workflow: Workflow): Promise<boolean> {
    const firestore = getFirestoreInstance();
    const workflowRef = doc(firestore, WORKFLOWS_COLLECTION, workflow.id);
    try {
        await setDoc(workflowRef, workflow, { merge: true });
        return true;
    } catch (error) {
        console.error('Error saving workflow to Firestore:', error);
        return false;
    }
}

export async function getWorkflow(id: string): Promise<Workflow | undefined> {
  const firestore = getFirestoreInstance();
  const workflowRef = doc(firestore, WORKFLOWS_COLLECTION, id);
  const docSnap = await getDoc(workflowRef);
  if (docSnap.exists()) {
    return docSnap.data() as Workflow;
  }
  return undefined;
}

export async function deleteWorkflow(id: string): Promise<boolean> {
    const firestore = getFirestoreInstance();
    const workflowRef = doc(firestore, WORKFLOWS_COLLECTION, id);
    try {
        await deleteDoc(workflowRef);
        return true;
    } catch (error) {
        console.error('Error deleting workflow from Firestore:', error);
        return false;
    }
}
