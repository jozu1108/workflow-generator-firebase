import type { WarehouseLocation, Carrier, Driver, Forklift, UserProfile } from './definitions';

export const sampleLocations: Omit<WarehouseLocation, 'id'>[] = [
    { name: 'Receiving Door 1', code: 'REC-01', type: 'door', status: 'active', qrCode: 'QR-REC-01', location: 'North Wall' },
    { name: 'Receiving Door 2', code: 'REC-02', type: 'door', status: 'active', qrCode: 'QR-REC-02', location: 'North Wall' },
    { name: 'Shipping Door 1', code: 'SHP-01', type: 'door', status: 'active', qrCode: 'QR-SHP-01', location: 'South Wall' },
    { name: 'Zone A', code: 'Z-A', type: 'zone', status: 'active' },
    { name: 'Zone B', code: 'Z-B', type: 'zone', status: 'active' },
    { name: 'Aisle A1', code: 'A1', type: 'aisle', status: 'active', parentLocationId: 'zone-a' },
    { name: 'Aisle A2', code: 'A2', type: 'aisle', status: 'active', parentLocationId: 'zone-a' },
    { name: 'Aisle B1', code: 'B1', type: 'aisle', status: 'active', parentLocationId: 'zone-b' },
    { name: 'Rack A1-01', code: 'A1-01', type: 'rack', status: 'active', parentLocationId: 'aisle-a1' },
    { name: 'Rack A1-02', code: 'A1-02', type: 'rack', status: 'full', parentLocationId: 'aisle-a1' },
    { name: 'Shelf A1-01-S1', code: 'A1-01-S1', type: 'shelf', status: 'active', parentLocationId: 'rack-a1-01' },
    { name: 'Shelf A1-01-S2', code: 'A1-01-S2', type: 'shelf', status: 'active', parentLocationId: 'rack-a1-01' },
    { name: 'Bin A1-01-S1-B1', code: 'A1-01-S1-B1', type: 'bin', status: 'active', parentLocationId: 'shelf-a1-01-s1', qrCode: 'QR-BIN-13' },
    { name: 'Bin A1-01-S1-B2', code: 'A1-01-S1-B2', type: 'bin', status: 'maintenance', parentLocationId: 'shelf-a1-01-s1', qrCode: 'QR-BIN-14' },
    { name: 'Cold Storage Region', code: 'CSR', type: 'region', status: 'active' },
    { name: 'Packing Area', code: 'PACK', type: 'area', status: 'active' },
];

export const sampleCarriers: Omit<Carrier, 'id'>[] = [
    { name: 'FedEx Freight', type: 'ltl', status: 'active', contact: 'John Doe', phone: '123-456-7890', email: 'john.doe@fedex.com' },
    { name: 'UPS', type: 'parcel', status: 'active', contact: 'Jane Smith', phone: '123-456-7891', email: 'jane.smith@ups.com' },
    { name: 'XPO Logistics', type: 'ftl', status: 'active', contact: 'Jim Brown', phone: '123-456-7892', email: 'jim.brown@xpo.com' },
    { name: 'Old Dominion', type: 'ltl', status: 'active', contact: 'Susan White', phone: '123-456-7893', email: 'susan.white@odfl.com' },
];

export const sampleDrivers: Omit<Driver, 'id'>[] = [
    { name: 'John Smith', licenseNumber: 'S12345678', phone: '555-0101', email: 'john.smith@driver.com', employmentType: 'company', carriers: ['fedex-freight'], status: 'available', cdlClass: 'A' },
    { name: 'Sarah Johnson', licenseNumber: 'J98765432', phone: '555-0102', email: 'sarah.j@driver.com', employmentType: 'freelance', carriers: ['ups'], status: 'available', cdlClass: 'A' },
    { name: 'Mike Williams', licenseNumber: 'W54321678', phone: '555-0103', email: 'mike.w@driver.com', employmentType: 'company', carriers: ['xpo-logistics'], status: 'on-duty', cdlClass: 'B' },
];

export const sampleForklifts: Omit<Forklift, 'id'>[] = [
    { name: 'Forklift #1', type: 'Electric', capacity: '5000 lbs', status: 'available', location: 'Zone A', qrCode: 'FL-001' },
    { name: 'Forklift #2', type: 'Propane', capacity: '3000 lbs', status: 'in-use', location: 'Zone B', qrCode: 'FL-002' },
    { name: 'Forklift #3', type: 'Diesel', capacity: '10000 lbs', status: 'maintenance', location: 'Maintenance Bay', qrCode: 'FL-003' },
];

export const sampleUsers: Omit<UserProfile, 'id' | 'orgId' | 'branchId' | 'warehouseId'>[] = [
    { full_name: "Alice Johnson", avatar_url: "https://picsum.photos/seed/alice/40/40", job_title: "Warehouse Manager", department: "Operations", email: "alice.j@example.com", roles: ['manager'] },
    { full_name: "Bob Williams", avatar_url: "https://picsum.photos/seed/bob/40/40", job_title: "Forklift Operator", department: "Operations", email: "bob.w@example.com", roles: ['agent'] },
    { full_name: "Charlie Brown", avatar_url: "https://picsum.photos/seed/charlie/40/40", job_title: "Dock Worker", department: "Receiving", email: "charlie.b@example.com", roles: ['agent'] },
];