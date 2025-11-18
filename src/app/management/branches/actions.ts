
'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { collection, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import type { Branch } from '@/lib/definitions';

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  orgId: z.string().min(1, 'Organization is required.'),
  region: z.string().min(2, 'Region must be at least 2 characters.'),
  street: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  country: z.string().optional(),
});

type FormState = {
  error?: string;
  success?: boolean;
}

export async function saveBranch(
  values: z.infer<typeof formSchema>
): Promise<FormState> {
  const { firestore } = initializeFirebase();
  const branchesCollection = collection(firestore, 'branches');
  
  try {
    const branchId = values.id || doc(branchesCollection).id;
    const branchRef = doc(branchesCollection, branchId);

    const branchData: Omit<Branch, 'id'> = {
      name: values.name,
      orgId: values.orgId,
      region: values.region,
      address: {
        street: values.street || '',
        city: values.city || '',
        state: values.state || '',
        zip: values.zip || '',
        country: values.country || '',
      }
    };

    await setDoc(branchRef, { ...branchData, id: branchId }, { merge: true });
    revalidatePath('/management/branches');
    return { success: true };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function deleteBranch(id: string): Promise<FormState> {
    if (!id) {
        return { error: 'Invalid branch ID' };
    }
    const { firestore } = initializeFirebase();
    try {
        await deleteDoc(doc(firestore, 'branches', id));
        revalidatePath('/management/branches');
        return { success: true };
    } catch (e: any) {
        return { error: e.message };
    }
}
