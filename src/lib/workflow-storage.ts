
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

export async function saveWorkflow(firestore: Firestore, workflow: Workflow): Promise<boolean> {
    const workflowRef = doc(firestore, WORKFLOWS_COLLECTION, workflow.id);
    
    // Do not await, chain a .catch block to handle errors non-blockingly
    // and provide rich contextual error information.
    return setDoc(workflowRef, workflow, { merge: true })
      .then(() => {
        return true; // Indicate success
      })
      .catch(error => {
        const permissionError = new FirestorePermissionError({
            path: workflowRef.path,
            operation: 'write', // or 'create'/'update'
            requestResourceData: workflow,
        });

        // Emit the rich error to be caught by the global error listener
        errorEmitter.emit('permission-error', permissionError);

        // Also log the original server error for server-side inspection if needed
        console.error('Original Firestore Error:', error); 
        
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
