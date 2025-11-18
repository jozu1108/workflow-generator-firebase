
'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { collection, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import type { Device } from '@/lib/definitions';

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, 'Name is required.'),
  type: z.string().min(1, 'Device type is required.'),
  status: z.string().min(1, 'Status is required.'),
  warehouseId: z.string().optional(),
  manufacturer: z.string().optional(),
  model: z.string().optional(),
  qrCode: z.string().optional(),
});

type FormState = {
  error?: string;
  success?: boolean;
}

export async function saveDevice(
  values: z.infer<typeof formSchema>
): Promise<FormState> {
  const { firestore } = initializeFirebase();
  const devicesCollection = collection(firestore, 'devices');
  
  try {
    const deviceId = values.id || doc(devicesCollection).id;
    const deviceRef = doc(devicesCollection, deviceId);

    const deviceData = {
      name: values.name,
      type: values.type,
      status: values.status,
      warehouseId: values.warehouseId || null,
      manufacturer: values.manufacturer || null,
      model: values.model || null,
      qrCode: values.qrCode || null,
    };
    
    await setDoc(deviceRef, { ...deviceData, id: deviceId }, { merge: true });
    revalidatePath('/management/devices');
    return { success: true };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function deleteDevice(id: string): Promise<FormState> {
    if (!id) {
        return { error: 'Invalid device ID' };
    }
    const { firestore } = initializeFirebase();
    try {
        await deleteDoc(doc(firestore, 'devices', id));
        revalidatePath('/management/devices');
        return { success: true };
    } catch (e: any) {
        return { error: e.message };
    }
}
