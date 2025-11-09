
import { collection, doc, writeBatch, type Firestore } from 'firebase/firestore';
import { sampleLocations, sampleCarriers, sampleDrivers, sampleForklifts, sampleUsers, sampleDimensioningDevices, sampleScreeningDevices, sampleDevices } from './seed-data';
import { Organization, Branch, Warehouse } from './definitions';

// Helper to generate a URL-friendly ID from a name
function createId(name: string): string {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export async function seedDatabase(db: Firestore) {
  const batch = writeBatch(db);

  // --- Create Default Hierarchy ---
  // 1. Organization
  const orgRef = doc(collection(db, 'organizations'));
  const defaultOrg: Organization = { id: orgRef.id, name: 'Default Logistics Inc.' };
  batch.set(orgRef, defaultOrg);

  // 2. Branch
  const branchRef = doc(collection(db, 'branches'));
  const defaultBranch: Branch = { id: branchRef.id, orgId: defaultOrg.id, name: 'Main Branch', region: 'North America' };
  batch.set(branchRef, defaultBranch);

  // 3. Warehouse
  const warehouseRef = doc(collection(db, 'warehouses'));
  const defaultWarehouse: Warehouse = { 
    id: warehouseRef.id, 
    branchId: defaultBranch.id, 
    name: 'Primary Warehouse', 
    code: 'JFK01', 
    capabilities: ['Temp Control', 'Hazmat'] 
  };
  batch.set(warehouseRef, defaultWarehouse);


  // Seed Locations
  const locationsCollection = collection(db, 'locations');
  sampleLocations.forEach(location => {
    const docRef = doc(locationsCollection);
    batch.set(docRef, { ...location, id: docRef.id, warehouseId: defaultWarehouse.id });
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

  // Seed Devices (Forklifts, Printers, Mobile Scanners)
  const devicesCollection = collection(db, 'devices');
  
  sampleForklifts.forEach(forklift => {
    const docRef = doc(devicesCollection);
    batch.set(docRef, { 
      id: docRef.id,
      name: forklift.name,
      type: 'forklift',
      status: forklift.status,
      warehouseId: defaultWarehouse.id,
      branchId: defaultBranch.id,
      manufacturer: 'Toyota', 
      model: forklift.type, 
      qrCode: forklift.qrCode,
      properties: {
        capacity: parseFloat(forklift.capacity),
        capacityUnit: 'lbs',
        fuelType: forklift.type.toLowerCase(),
      }
    });
  });

  sampleDevices.forEach(device => {
    const docRef = doc(devicesCollection);
    batch.set(docRef, { 
        ...device, 
        id: docRef.id,
        warehouseId: defaultWarehouse.id,
        branchId: defaultBranch.id
    });
  });

  // Seed Dimensioning Devices
  const dimensioningDevicesCollection = collection(db, 'dimensioning_devices');
  sampleDimensioningDevices.forEach(device => {
    const docRef = doc(dimensioningDevicesCollection);
    batch.set(docRef, { ...device, id: docRef.id, warehouse_id: defaultWarehouse.id });
  });

  // Seed Screening Devices
  const screeningDevicesCollection = collection(db, 'screening_devices');
  sampleScreeningDevices.forEach(device => {
    const docRef = doc(screeningDevicesCollection);
    batch.set(docRef, { ...device, id: docRef.id, warehouse_id: defaultWarehouse.id });
  });

  // Seed Users
  const usersCollection = collection(db, 'users');
  sampleUsers.forEach(user => {
    const docRef = doc(usersCollection);
    batch.set(docRef, { 
      ...user, 
      id: docRef.id,
      orgId: defaultOrg.id,
      branchId: defaultBranch.id,
      warehouseId: defaultWarehouse.id
    });
  });

  // Commit the batch
  await batch.commit();
}
