
'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { collection, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import type { Warehouse } from '@/lib/definitions';

const formSchema = z.object({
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
  values: z.infer<typeof formSchema>
): Promise<FormState> {
  const { firestore } = initializeFirebase();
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
    revalidatePath('/management/warehouses');
    return { success: true };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function deleteWarehouse(id: string): Promise<FormState> {
    if (!id) {
        return { error: 'Invalid warehouse ID' };
    }
    const { firestore } = initializeFirebase();
    try {
        await deleteDoc(doc(firestore, 'warehouses', id));
        revalidatePath('/management/warehouses');
        return { success: true };
    } catch (e: any) {
        return { error: e.message };
    }
}
