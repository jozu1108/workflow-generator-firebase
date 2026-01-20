'use client';

import { z } from 'zod';
import { collection, doc, setDoc, deleteDoc, Firestore } from 'firebase/firestore';
import type { Warehouse } from '@/lib/definitions';

export const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  branchId: z.string().min(1, 'Branch is required.'),
  code: z.string().min(2, 'Warehouse code must be at least 2 characters.'),
});

type FormState = {
  error?: string;
  success?: boolean;
}

export async function saveWarehouse(
  firestore: Firestore,
  values: z.infer<typeof formSchema>
): Promise<FormState> {
  const warehousesCollection = collection(firestore, 'warehouses');

  try {
    const warehouseId = values.id || doc(warehousesCollection).id;
    const warehouseRef = doc(warehousesCollection, warehouseId);

    const warehouseData: Omit<Warehouse, 'id' | 'capabilities' | 'location'> = {
      name: values.name,
      branchId: values.branchId,
      code: values.code,
    };

    // Add empty capabilities array for new warehouses
    const finalData = {
      ...warehouseData,
      id: warehouseId,
      capabilities: values.id ? undefined : []
    };

    await setDoc(warehouseRef, finalData, { merge: true });
    return { success: true };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function deleteWarehouse(firestore: Firestore, id: string): Promise<FormState> {
  if (!id) {
    return { error: 'Invalid warehouse ID' };
  }
  try {
    await deleteDoc(doc(firestore, 'warehouses', id));
    return { success: true };
  } catch (e: any) {
    return { error: e.message };
  }
}
