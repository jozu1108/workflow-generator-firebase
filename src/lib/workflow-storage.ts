
import { collection, doc, getDoc, getDocs, setDoc, deleteDoc, type Firestore } from 'firebase/firestore';
import type { Workflow } from './definitions';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const WORKFLOWS_COLLECTION = 'workflows';

export async function getWorkflows(firestore: Firestore): Promise<Workflow[]> {
  const workflowsCol = collection(firestore, WORKFLOWS_COLLECTION);
  const snapshot = await getDocs(workflowsCol);
  return snapshot.docs.map(doc => doc.data() as Workflow);
}

export function saveWorkflow(firestore: Firestore, workflow: Workflow): Promise<boolean> {
    const workflowRef = doc(firestore, WORKFLOWS_COLLECTION, workflow.id);
    
    return setDoc(workflowRef, workflow, { merge: true })
      .then(() => {
        return true; // Indicate success
      })
      .catch(error => {
        const permissionError = new FirestorePermissionError({
            path: workflowRef.path,
            operation: 'write', 
            requestResourceData: workflow,
        });

        errorEmitter.emit('permission-error', permissionError);
        
        return false; // Indicate failure
      });
}

export async function getWorkflow(firestore: Firestore, id: string): Promise<Workflow | undefined> {
  const workflowRef = doc(firestore, WORKFLOWS_COLLECTION, id);
  const docSnap = await getDoc(workflowRef);
  if (docSnap.exists()) {
    return docSnap.data() as Workflow;
  }
  return undefined;
}

export function deleteWorkflow(firestore: Firestore, id: string): Promise<boolean> {
    const workflowRef = doc(firestore, WORKFLOWS_COLLECTION, id);
    return deleteDoc(workflowRef)
      .then(() => {
        return true;
      })
      .catch(error => {
        const permissionError = new FirestorePermissionError({
          path: workflowRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        return false;
      });
}
