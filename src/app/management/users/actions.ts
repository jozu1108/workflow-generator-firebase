
'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { collection, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import type { UserProfile } from '@/lib/definitions';

const formSchema = z.object({
  id: z.string().optional(),
  full_name: z.string().min(2, 'Full name is required.'),
  email: z.string().email('Invalid email address.'),
  job_title: z.string().optional(),
  department: z.string().optional(),
  warehouseId: z.string().min(1, 'Warehouse is required.'),
});

type FormState = {
  error?: string;
  success?: boolean;
}

export async function saveUser(
  values: z.infer<typeof formSchema>
): Promise<FormState> {
  const { firestore } = initializeFirebase();
  const usersCollection = collection(firestore, 'users');
  
  try {
    const userId = values.id || doc(usersCollection).id;
    const userRef = doc(usersCollection, userId);

    const userData = {
      full_name: values.full_name,
      email: values.email,
      job_title: values.job_title || null,
      department: values.department || null,
      warehouseId: values.warehouseId,
      // In a real app, orgId and branchId would be derived from warehouseId
      orgId: 'logi-core-dynamics',
      branchId: 'north-america-division',
      avatar_url: values.id ? undefined : `https://picsum.photos/seed/${userId}/40/40`,
      roles: values.id ? undefined : [],
    };
    
    await setDoc(userRef, { ...userData, id: userId }, { merge: true });
    revalidatePath('/management/users');
    return { success: true };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function deleteUser(id: string): Promise<FormState> {
    if (!id) {
        return { error: 'Invalid user ID' };
    }
    const { firestore } = initializeFirebase();
    try {
        await deleteDoc(doc(firestore, 'users', id));
        revalidatePath('/management/users');
        return { success: true };
    } catch (e: any) {
        return { error: e.message };
    }
}
