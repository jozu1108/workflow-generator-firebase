

import { collection, doc, writeBatch, type Firestore } from 'firebase/firestore';
import { sampleOrganizations, sampleBranches, sampleWarehouses, sampleLocations, sampleCarriers, sampleDrivers, sampleUsers, sampleDimensioningDevices, sampleScreeningDevices, sampleDevices, sampleMilestones, sampleChecklistTemplates } from './seed-data';
import { Organization, Branch, Warehouse } from './definitions';

// Helper to generate a URL-friendly ID from a name
function createId(name: string): string {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export async function seedDatabase(db: Firestore) {
  const batch = writeBatch(db);

  // --- Seed Global Collections First ---
  // Seed Milestones
  const milestonesCollection = collection(db, 'milestones');
  sampleMilestones.forEach(milestone => {
    // Use the milestone's 'code' as the document ID to prevent duplicates
    const docRef = doc(milestonesCollection, milestone.code);
    batch.set(docRef, { ...milestone, id: docRef.id });
  });

  // Seed Checklist Templates
  const checklistsCollection = collection(db, 'checklist_templates');
  sampleChecklistTemplates.forEach(template => {
    const docRef = doc(checklistsCollection);
    batch.set(docRef, { ...template, id: docRef.id });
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

  // --- Create Hierarchical Structure ---
  const createdWarehouses: { id: string; branchId: string; orgId: string }[] = [];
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
  
  // Commit hierarchical data and global collections
  await batch.commit();

  // --- Seed child collections for EACH warehouse AND global collections ---
  const secondBatch = writeBatch(db);
  const globalUsersCollection = collection(db, 'users');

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
    sampleUsers.forEach(user => {
      // Create user in the global /users collection
      const userRef = doc(globalUsersCollection);
      const userData = { 
        ...user, 
        id: userRef.id,
        orgId: wh.orgId,
        branchId: wh.branchId,
        warehouseId: wh.id
      };
      secondBatch.set(userRef, userData);

      // Also create user in the nested collection for organizational context
      const nestedUserRef = doc(collection(db, `organizations/${wh.orgId}/branches/${wh.branchId}/warehouses/${wh.id}/users`));
      secondBatch.set(nestedUserRef, { ...userData, id: nestedUserRef.id }); // Use new ID for nested
    });
  }

  // Commit the batch for all child collections
  await secondBatch.commit();
}
