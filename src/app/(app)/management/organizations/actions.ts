
'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { getFirestoreAdmin } from '@/firebase/server-init';
import { collection, doc, addDoc, setDoc, deleteDoc } from 'firebase-admin/firestore';
import type { Organization } from '@/lib/definitions';

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  corporateReg: z.string().optional(),
  taxId: z.string().optional(),
  billingAddress: z.string().optional(),
  billingEmail: z.string().email({ message: 'Invalid email address.' }).optional().or(z.literal('')),
});

type FormState = {
  error?: string;
  success?: boolean;
}

export async function saveOrganization(
  values: z.infer<typeof formSchema>
): Promise<FormState> {
  const validatedFields = formSchema.safeParse(values);

  if (!validatedFields.success) {
    return {
      error: 'Invalid data provided.',
    };
  }

  const { id, name, corporateReg, taxId, billingAddress, billingEmail } = validatedFields.data;
  const firestore = getFirestoreAdmin();

  const orgData: Omit<Organization, 'id'> = {
    name,
    corporateDetails: {
      registrationNumber: corporateReg,
      taxId: taxId,
    },
    billingInfo: {
      address: billingAddress,
      contactEmail: billingEmail,
    }
  };

  try {
    if (id) {
      // Update existing document
      const docRef = doc(firestore, 'organizations', id);
      await setDoc(docRef, orgData, { merge: true });
    } else {
      // Create new document
      await addDoc(collection(firestore, 'organizations'), orgData);
    }
    revalidatePath('/management/organizations');
    return { success: true };
  } catch (e: any) {
    return { error: e.message || 'An unknown error occurred.' };
  }
}

export async function deleteOrganization(id: string): Promise<FormState> {
    if (!id) {
        return { error: 'Invalid organization ID' };
    }
    const firestore = getFirestoreAdmin();
    try {
        await deleteDoc(doc(firestore, 'organizations', id));
        revalidatePath('/management/organizations');
        return { success: true };
    } catch(e: any) {
        return { error: e.message || 'An unknown error occurred.' };
    }
}
