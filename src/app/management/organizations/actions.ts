'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { collection, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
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
  const { firestore } = initializeFirebase();
  const orgsCollection = collection(firestore, 'organizations');
  
  try {
    const orgId = values.id || doc(orgsCollection).id;
    const orgRef = doc(orgsCollection, orgId);

    const orgData: Omit<Organization, 'id'> = {
      name: values.name,
      corporateDetails: {
        registrationNumber: values.corporateReg,
        taxId: values.taxId,
      },
      billingInfo: {
        address: values.billingAddress,
        contactEmail: values.billingEmail,
      }
    };

    await setDoc(orgRef, { ...orgData, id: orgId }, { merge: true });
    revalidatePath('/management/organizations');
    return { success: true };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function deleteOrganization(id: string): Promise<FormState> {
  if (!id) {
    return { error: 'Invalid organization ID' };
  }
  
  const { firestore } = initializeFirebase();
  try {
    await deleteDoc(doc(firestore, 'organizations', id));
    revalidatePath('/management/organizations');
    return { success: true };
  } catch (e: any) {
    return { error: e.message };
  }
}
