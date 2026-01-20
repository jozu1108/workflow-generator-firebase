
'use client';

import { z } from 'zod';
import { collection, doc, setDoc, deleteDoc, Firestore } from 'firebase/firestore';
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
  firestore: Firestore,
  values: z.infer<typeof formSchema>
): Promise<FormState> {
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
    return { success: true };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function deleteOrganization(firestore: Firestore, id: string): Promise<FormState> {
  if (!id) {
    return { error: 'Invalid organization ID' };
  }

  try {
    await deleteDoc(doc(firestore, 'organizations', id));
    return { success: true };
  } catch (e: any) {
    return { error: e.message };
  }
}
