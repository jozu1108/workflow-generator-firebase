import { collection, doc, getDoc, getDocs, setDoc, deleteDoc, type Firestore } from 'firebase/firestore';
import type { Workflow } from './definitions';

const WORKFLOWS_COLLECTION = 'workflows';

export async function getWorkflows(firestore: Firestore): Promise<Workflow[]> {
  const workflowsCol = collection(firestore, WORKFLOWS_COLLECTION);
  const snapshot = await getDocs(workflowsCol);
  return snapshot.docs.map(doc => doc.data() as Workflow);
}

export async function saveWorkflow(firestore: Firestore, workflow: Workflow): Promise<boolean> {
    const workflowRef = doc(firestore, WORKFLOWS_COLLECTION, workflow.id);
    try {
        await setDoc(workflowRef, workflow, { merge: true });
        return true;
    } catch (error) {
        console.error('Error saving workflow to Firestore:', error);
        return false;
    }
}

export async function getWorkflow(firestore: Firestore, id: string): Promise<Workflow | undefined> {
  const workflowRef = doc(firestore, WORKFLOWS_COLLECTION, id);
  const docSnap = await getDoc(workflowRef);
  if (docSnap.exists()) {
    return docSnap.data() as Workflow;
  }
  return undefined;
}

export async function deleteWorkflow(firestore: Firestore, id: string): Promise<boolean> {
    const workflowRef = doc(firestore, WORKFLOWS_COLLECTION, id);
    try {
        await deleteDoc(workflowRef);
        return true;
    } catch (error) {
        console.error('Error deleting workflow from Firestore:', error);
        return false;
    }
}
