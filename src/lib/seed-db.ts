import { collection, doc, writeBatch, type Firestore } from 'firebase/firestore';
import { sampleLocations, sampleCarriers, sampleDrivers, sampleForklifts, sampleUsers } from './seed-data';

// Helper to generate a URL-friendly ID from a name
function createId(name: string): string {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export async function seedDatabase(db: Firestore) {
  const batch = writeBatch(db);

  // Seed Locations
  const locationsCollection = collection(db, 'locations');
  sampleLocations.forEach(location => {
    const docId = createId(location.name);
    const docRef = doc(locationsCollection, docId);
    batch.set(docRef, { ...location, id: docId });
  });

  // Seed Carriers
  const carriersCollection = collection(db, 'carriers');
  sampleCarriers.forEach(carrier => {
    const docId = createId(carrier.name);
    const docRef = doc(carriersCollection, docId);
    batch.set(docRef, { ...carrier, id: docId });
  });

  // Seed Drivers
  const driversCollection = collection(db, 'drivers');
  sampleDrivers.forEach(driver => {
    const docId = createId(driver.name);
    const docRef = doc(driversCollection, docId);
    batch.set(docRef, { ...driver, id: docId });
  });

  // Seed Forklifts
  const forkliftsCollection = collection(db, 'forklifts');
  sampleForklifts.forEach(forklift => {
    const docId = createId(forklift.name);
    const docRef = doc(forkliftsCollection, docId);
    batch.set(docRef, { ...forklift, id: docId });
  });

  // Seed Users - Assuming a default org/branch/warehouse for now
  const usersCollection = collection(db, 'users');
  sampleUsers.forEach(user => {
    const docId = createId(user.full_name);
    const docRef = doc(usersCollection, docId);
    batch.set(docRef, { 
      ...user, 
      id: docId,
      orgId: 'default-org',
      branchId: 'default-branch',
      warehouseId: 'default-warehouse'
    });
  });

  // Commit the batch
  await batch.commit();
}
