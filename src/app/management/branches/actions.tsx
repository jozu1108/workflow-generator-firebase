'use client';

import { z } from 'zod';
import { collection, doc, setDoc, deleteDoc, Firestore } from 'firebase/firestore';
import type { Branch } from '@/lib/definitions';

export const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  orgId: z.string().min(1),
  region: z.string().min(2),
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
  firestore: Firestore,
  values: z.infer<typeof formSchema>
): Promise<FormState> {
  const branchesCollection = collection(firestore, 'branches');

  try {
    const branchId = values.id || doc(branchesCollection).id;
    const branchRef = doc(branchesCollection, branchId);

    const branchData: Partial<Branch> = {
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
    return { success: true };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function deleteBranch(firestore: Firestore, id: string): Promise<FormState> {
  if (!id) {
    return { error: 'Invalid branch ID' };
  }
  try {
    await deleteDoc(doc(firestore, 'branches', id));
    return { success: true };
  } catch (e: any) {
    return { error: e.message };
  }
}
