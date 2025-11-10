
import { collection, doc, writeBatch, type Firestore } from 'firebase/firestore';
import { sampleOrganizations, sampleBranches, sampleWarehouses, sampleLocations, sampleCarriers, sampleDrivers, sampleUsers, sampleDimensioningDevices, sampleScreeningDevices, sampleDevices, sampleMilestones } from './seed-data';
import { Organization, Branch, Warehouse } from './definitions';

// Helper to generate a URL-friendly ID from a name
function createId(name: string): string {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export async function seedDatabase(db: Firestore) {
  const batch = writeBatch(db);
  const createdWarehouses: { id: string; branchId: string; orgId: string }[] = [];

  // --- Create Hierarchical Structure ---
  for (const orgData of sampleOrganizations) {
    const orgRef = doc(collection(db, 'organizations'));
    const newOrg = { ...orgData, id: orgRef.id };
    batch.set(orgRef, newOrg);

    for (const branchData of sampleBranches) {
      const branchRef = doc(collection(db, 'branches'));
      const newBranch = { ...branchData, id: branchRef.id, orgId: newOrg.id };
      batch.set(branchRef, newBranch);

      for (const warehouseData of sampleWarehouses) {
        const warehouseRef = doc(collection(db, 'warehouses'));
        const newWarehouse = { ...warehouseData, id: warehouseRef.id, branchId: newBranch.id };
        batch.set(warehouseRef, newWarehouse);
        createdWarehouses.push({ id: newWarehouse.id, branchId: newBranch.id, orgId: newOrg.id });
      }
    }
  }
  
  // Commit hierarchical data first to ensure warehouses exist before adding devices/users
  await batch.commit();

  // --- Seed child collections for EACH warehouse ---
  const secondBatch = writeBatch(db);

  for (const wh of createdWarehouses) {
    // Seed Locations for each warehouse
    const locationsCollection = collection(db, 'locations');
    sampleLocations.forEach(location => {
      const docRef = doc(locationsCollection);
      secondBatch.set(docRef, { ...location, id: docRef.id, warehouseId: wh.id });
    });

    // Seed Devices for each warehouse
    const devicesCollection = collection(db, 'devices');
    sampleDevices.forEach(device => {
        const docRef = doc(devicesCollection);
        secondBatch.set(docRef, { 
            ...device, 
            id: docRef.id,
            warehouseId: wh.id,
            branchId: wh.branchId
        });
    });

    // Seed Dimensioning Devices for each warehouse
    const dimensioningDevicesCollection = collection(db, 'dimensioning_devices');
    sampleDimensioningDevices.forEach(device => {
      const docRef = doc(dimensioningDevicesCollection);
      secondBatch.set(docRef, { ...device, id: docRef.id, warehouse_id: wh.id });
    });

    // Seed Screening Devices for each warehouse
    const screeningDevicesCollection = collection(db, 'screening_devices');
    sampleScreeningDevices.forEach(device => {
      const docRef = doc(screeningDevicesCollection);
      secondBatch.set(docRef, { ...device, id: docRef.id, warehouse_id: wh.id });
    });
    
    // Seed Users for each warehouse
    const usersCollection = collection(db, 'users');
    sampleUsers.forEach(user => {
      const docRef = doc(usersCollection);
      secondBatch.set(docRef, { 
        ...user, 
        id: docRef.id,
        orgId: wh.orgId,
        branchId: wh.branchId,
        warehouseId: wh.id
      });
    });
  }

  // Seed Global Collections (Carriers, Drivers) - these are not tied to a warehouse
  const carriersCollection = collection(db, 'carriers');
  sampleCarriers.forEach(carrier => {
    const docId = createId(carrier.name);
    const docRef = doc(carriersCollection, docId);
    secondBatch.set(docRef, { ...carrier, id: docId });
  });

  const driversCollection = collection(db, 'drivers');
  sampleDrivers.forEach(driver => {
    const docId = createId(driver.name);
    const docRef = doc(driversCollection, docId);
    secondBatch.set(docRef, { ...driver, id: docId });
  });

  // Seed Milestones
  const milestonesCollection = collection(db, 'milestones');
  sampleMilestones.forEach(milestone => {
    const docRef = doc(milestonesCollection);
    secondBatch.set(docRef, { ...milestone, id: docRef.id });
  });


  // Commit the batch for all child collections
  await secondBatch.commit();
}

    