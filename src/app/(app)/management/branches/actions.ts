
'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { collection, doc, addDoc, setDoc, deleteDoc } from 'firebase-admin/firestore';
import { getFirestoreAdmin } from '@/firebase/server-init';
import type { Branch } from '@/lib/definitions';

const formSchema = z.object({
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
  values: z.infer<typeof formSchema>
): Promise<FormState> {
  const validatedFields = formSchema.safeParse(values);

  if (!validatedFields.success) {
    return {
      error: 'Invalid data provided.',
    };
  }

  const { id, name, orgId, region, street, city, state, zip, country } = validatedFields.data;
  const firestore = getFirestoreAdmin();

  const branchData: Omit<Branch, 'id'> = {
    name,
    orgId,
    region,
    address: {
      street: street || '',
      city: city || '',
      state: state || '',
      zip: zip || '',
      country: country || '',
    }
  };

  try {
    const collectionRef = collection(firestore, 'branches');
    if (id) {
      await setDoc(doc(collectionRef, id), branchData, { merge: true });
    } else {
      await addDoc(collectionRef, branchData);
    }
    revalidatePath('/management/branches');
    return { success: true };
  } catch (e: any) {
    return { error: e.message || 'An unknown error occurred.' };
  }
}

export async function deleteBranch(id: string): Promise<FormState> {
    if (!id) {
        return { error: 'Invalid branch ID' };
    }
    const firestore = getFirestoreAdmin();
    try {
        await deleteDoc(doc(firestore, 'branches', id));
        revalidatePath('/management/branches');
        return { success: true };
    } catch(e: any) {
        return { error: e.message || 'An unknown error occurred.' };
    }
}
