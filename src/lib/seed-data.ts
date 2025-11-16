
import type { WarehouseLocation, Carrier, Driver, Forklift, UserProfile, Device, DimensioningDevice, ScreeningDevice, Organization, Branch, Warehouse, Milestone, ChecklistTemplate } from './definitions';

export const sampleOrganizations: Omit<Organization, 'id'>[] = [
    { name: 'LogiCore Dynamics' },
    { name: 'SwiftHaul Logistics' },
    { name: 'Apex Global Freight' },
];

export const sampleBranches: Omit<Branch, 'id' | 'orgId'>[] = [
    { name: 'North America Division', region: 'NA' },
    { name: 'European Operations', region: 'EMEA' },
    { name: 'Asia-Pacific Forwarding', region: 'APAC' },
];

export const sampleWarehouses: Omit<Warehouse, 'id' | 'branchId'>[] = [
    { name: 'JFK International Hub', code: 'JFK01', capabilities: ['Temp Control', 'Hazmat', 'Cross-docking'] },
    { name: 'LAX West Coast Gateway', code: 'LAX01', capabilities: ['Order Fulfillment', 'Cross-docking'] },
    { name: 'ORD Midwest Hub', code: 'ORD01', capabilities: ['Temp Control', 'Order Fulfillment'] },
];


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
    { name: 'DHL', type: 'parcel', status: 'active', contact: 'Carlos Ray', phone: '234-567-8901', email: 'carlos.r@dhl.com' },
    { name: 'Saia', type: 'ltl', status: 'active', contact: 'Maria Garcia', phone: '345-678-9012', email: 'maria.g@saia.com' },
    { name: 'Estes Express Lines', type: 'ltl', status: 'active', contact: 'David Lee', phone: '456-789-0123', email: 'david.l@estes.com' },
    { name: 'YRC Freight', type: 'ltl', status: 'inactive', contact: 'Chen Wang', phone: '567-890-1234', email: 'chen.w@yrc.com' },
    { name: 'Knight-Swift Transportation', type: 'ftl', status: 'active', contact: 'Emily Clark', phone: '678-901-2345', email: 'emily.c@swifttrans.com' },
    { name: 'Schneider National', type: 'ftl', status: 'active', contact: 'Brian Hall', phone: '789-012-3456', email: 'brian.h@schneider.com' },
    { name: 'J.B. Hunt', type: 'ftl', status: 'active', contact: 'Laura Scott', phone: '890-123-4567', email: 'laura.s@jbhunt.com' },
    { name: 'TFI International', type: 'ftl', status: 'active', contact: 'Kevin Baker', phone: '901-234-5678', email: 'kevin.b@tfiintl.com' },
    { name: 'USPS', type: 'parcel', status: 'active', contact: 'Postmaster', phone: '800-275-8777', email: 'postmaster@usps.gov' },
    { name: 'C.H. Robinson', type: 'freight', status: 'active', contact: 'Linda Adams', phone: '012-345-6789', email: 'linda.a@chrobinson.com' },
    { name: 'Kuehne + Nagel', type: 'freight', status: 'active', contact: 'Peter Miller', phone: '111-222-3333', email: 'peter.m@kuehne-nagel.com' },
    { name: 'DB Schenker', type: 'freight', status: 'active', contact: 'Heidi Klum', phone: '222-333-4444', email: 'heidi.k@dbschenker.com' },
    { name: 'OnTrac', type: 'parcel', status: 'active', contact: 'Support', phone: '800-334-5000', email: 'support@ontrac.com' },
    { name: 'LaserShip', type: 'parcel', status: 'active', contact: 'Help Desk', phone: '800-527-3764', email: 'help@lasership.com' },
    { name: 'DSV', type: 'freight', status: 'active', contact: 'Jens Bjørn', phone: '444-555-6666', email: 'jens.b@dsv.com' },
    { name: 'Maersk', type: 'freight', status: 'active', contact: 'Søren Skou', phone: '555-666-7777', email: 'soren.s@maersk.com' },
    { name: 'CMA CGM', type: 'freight', status: 'active', contact: 'Rodolphe Saadé', phone: '666-777-8888', email: 'rodolphe.s@cma-cgm.com' }
];

export const sampleDrivers: Omit<Driver, 'id'>[] = [
    { name: 'John Smith', licenseNumber: 'S12345678', phone: '555-0101', email: 'john.smith@driver.com', employmentType: 'company', carriers: ['fedex-freight'], status: 'available', cdlClass: 'A' },
    { name: 'Sarah Johnson', licenseNumber: 'J98765432', phone: '555-0102', email: 'sarah.j@driver.com', employmentType: 'freelance', carriers: ['ups'], status: 'available', cdlClass: 'A' },
    { name: 'Mike Williams', licenseNumber: 'W54321678', phone: '555-0103', email: 'mike.w@driver.com', employmentType: 'company', carriers: ['xpo-logistics'], status: 'on-duty', cdlClass: 'B' },
];

export const sampleUsers: Omit<UserProfile, 'id' | 'orgId' | 'branchId' | 'warehouseId'>[] = [
    { full_name: "Alice Johnson", avatar_url: "https://picsum.photos/seed/alice/40/40", job_title: "Warehouse Manager", department: "Operations", email: "alice.j@example.com", roles: [{name: 'manager'}] },
    { full_name: "Bob Williams", avatar_url: "https://picsum.photos/seed/bob/40/40", job_title: "Forklift Operator", department: "Operations", email: "bob.w@example.com", roles: [{name: 'agent'}] },
    { full_name: "Charlie Brown", avatar_url: "https://picsum.photos/seed/charlie/40/40", job_title: "Dock Worker", department: "Receiving", email: "charlie.b@example.com", roles: [{name: 'agent'}] },
];

export const sampleDimensioningDevices: Omit<DimensioningDevice, 'id' | 'warehouse_id'>[] = [
    {
        device_name: "Pallet Dimensioner 1",
        vendor: "CubiScan",
        model: "1200-AKL",
        serial_number: "CS1200-001",
        device_type: "Pallet",
        status: "active",
        max_length_inches: 120, max_width_inches: 96, max_height_inches: 96,
        min_length_inches: 6, min_width_inches: 6, min_height_inches: 6,
        accuracy_inches: 0.5,
        max_weight_lbs: 5000,
        features: ["In-motion scanning", "Barcode reading"],
        certifications: ["NTEP"],
        installation_date: "2023-01-15",
        installation_location: "Receiving Dock 3",
        api_enabled: true,
        api_type: "REST API",
        api_endpoint: "https://api.cubiscan.com/v1/devices/CS1200-001",
        iot_device_id: "IOT-CS-001",
        iot_connection_type: "Ethernet",
        iot_ip_address: "192.168.1.101",
        notes: "Primary dimensioner for large freight.",
        next_calibration_due: "2025-01-15",
    },
    {
        device_name: "Parcel Scanner 1",
        vendor: "Mettler Toledo",
        model: "TLD970",
        serial_number: "MT-TLD970-002",
        device_type: "Parcel",
        status: "active",
        max_length_inches: 40, max_width_inches: 30, max_height_inches: 25,
        min_length_inches: 2, min_width_inches: 2, min_height_inches: 2,
        accuracy_inches: 0.1,
        max_weight_lbs: 150,
        features: ["Dynamic capture", "Weight integration"],
        certifications: ["OIML R129", "NTEP"],
        installation_date: "2023-05-20",
        installation_location: "Conveyor Line 1",
        api_enabled: true,
        api_type: "REST API",
        api_endpoint: "https://api.mt.com/v1/devices/MT-TLD970-002",
        iot_device_id: "IOT-MT-002",
        iot_connection_type: "WiFi",
        iot_ip_address: "192.168.1.102",
        notes: "High-speed parcel dimensioning.",
        next_calibration_due: "2024-11-20",
    }
];

export const sampleScreeningDevices: Omit<ScreeningDevice, 'id' | 'warehouse_id'>[] = [
    {
        device_name: "ETD Station 1",
        device_type: "ETD",
        manufacturer: "Smiths Detection",
        model: "IONSCAN 600",
        serial_number: "SD-IS600-001",
        location: "Cargo Screening Area A",
        status: "active",
        detection_time: "< 8 seconds",
        detection_sensitivity: "Nanogram level",
        api_enabled: false,
        certifications: ["TSA Certified"],
        notes: "Used for primary screening of small parcels."
    },
    {
        device_name: "X-Ray Bay 1",
        device_type: "XRAY",
        manufacturer: "Rapiscan Systems",
        model: "620XR",
        serial_number: "RP-620XR-005",
        location: "Cargo Screening Area B",
        status: "maintenance",
        tunnel_size: "620mm x 420mm",
        api_enabled: true,
        api_endpoint: "https://api.rapiscan.com/v2/scanners/RP-620XR-005",
        certifications: ["TSA Certified", "ECAC"],
        notes: "Generator requires servicing."
    },
    {
        device_name: "ETD Station 2 (Mobile)",
        device_type: "ETD",
        manufacturer: "DSA Detection",
        model: "ITEMISER 4DX",
        serial_number: "DSA-IT4DX-011",
        location: "Mobile Unit 1",
        status: "active",
        detection_time: "< 10 seconds",
        detection_sensitivity: "Picogram level",
        battery_life: "4 hours",
        api_enabled: true,
        iot_protocol: "MQTT",
        certifications: ["TSA Certified"],
        notes: "Mobile unit for random screening."
    }
];

export const sampleDevices: Omit<Device, 'id'>[] = [
    {
        name: "FL01 - Crown",
        type: "forklift",
        status: 'active',
        manufacturer: 'Crown', 
        model: 'SC Series', 
        qrCode: 'FL-001',
        properties: {
            capacity: 4000,
            capacityUnit: 'lbs',
            fuelType: 'electric',
        }
    },
     {
        name: "FL02 - Hyster",
        type: "forklift",
        status: 'active',
        manufacturer: 'Hyster', 
        model: 'H50XT', 
        qrCode: 'FL-002',
        properties: {
            capacity: 5000,
            capacityUnit: 'lbs',
            fuelType: 'propane',
        }
    },
     {
        name: "FL03 - Toyota",
        type: "forklift",
        status: 'maintenance',
        manufacturer: 'Toyota', 
        model: '8-Series', 
        qrCode: 'FL-003',
        properties: {
            capacity: 8000,
            capacityUnit: 'lbs',
            fuelType: 'diesel',
        }
    },
    {
        name: "Label Printer - Dock A",
        type: "printer",
        manufacturer: "Zebra",
        model: "ZT411",
        status: 'active',
        properties: {
            networkConnection: 'ethernet',
            ipAddress: '192.168.1.201',
            supportedPaperSizes: ['4x6']
        }
    },
    {
        name: "Document Printer - Office",
        type: "printer",
        manufacturer: "HP",
        model: "LaserJet Pro M404dn",
        status: 'active',
        properties: {
            networkConnection: 'ethernet',
            ipAddress: '192.168.1.200',
            supportedPaperSizes: ['letter', 'legal', 'a4']
        }
    },
    {
        name: "Zebra TC57 - Handheld 1",
        type: "mobile",
        manufacturer: "Zebra",
        model: "TC57",
        status: "active",
        properties: {
            os: "Android",
            hasDimensioning: true,
        }
    },
     {
        name: "Honeywell CT40 - Handheld 2",
        type: "mobile",
        manufacturer: "Honeywell",
        model: "CT40",
        status: "active",
        properties: {
            os: "Android",
            hasDimensioning: false,
        }
    },
    {
        name: "K9 Unit - Rex",
        type: "k9",
        manufacturer: "N/A",
        model: "German Shepherd",
        status: 'active',
        properties: {
            handlerName: 'Officer Smith',
            dogName: 'Rex',
            dogBreed: 'German Shepherd',
        }
    }
];

export const sampleMilestones: Omit<Milestone, 'id'>[] = [
    {
        code: "RLS",
        name: "Released",
        event: "load-complete",
        descriptionTemplate: "SRC=Cargomatrix | Cargo released for {reference} | LOC={facility}",
        icon: "🚚"
    },
    {
        code: "RCV",
        name: "Received",
        event: "unload-complete",
        descriptionTemplate: "SRC=Cargomatrix | Cargo received for {reference} | LOC={facility}",
        icon: "🚛"
    },
    {
        code: "CIC",
        name: "Inspection Complete",
        event: "inspection-complete",
        descriptionTemplate: "SRC=Cargomatrix | Inspection completed for {reference} | LOC={facility}",
        icon: "🛡️"
    },
    {
        code: "PKC",
        name: "Packing Complete",
        event: "follow-up-created",
        descriptionTemplate: "SRC=Cargomatrix | Packing completed for {reference} | LOC={facility}",
        icon: "📦"
    },
    {
        code: "PRE",
        name: "Cargo Prepared For Loading",
        event: "build-complete",
        descriptionTemplate: "SRC=Cargomatrix | {reference} is prepared and ready for loading | LOC={facility}",
        icon: "📦"
    },
    {
        code: "WPK",
        name: "Warehouse Picked",
        event: "pick-complete",
        descriptionTemplate: "SRC=Cargomatrix | {reference} is picked and ready for {process} | LOC={facility}",
        icon: " forklift"
    },
    {
        code: "WPT",
        name: "Warehouse Put Away",
        event: "put-away-complete",
        descriptionTemplate: "SRC=Cargomatrix | Warehouse put-away is completed for {reference} | LOC={facility}",
        icon: " forklift"
    },
    {
        code: "ADR",
        name: "Arrival Documents Reviewed",
        event: "unload-pending",
        descriptionTemplate: "SRC=Cargomatrix | Arrival documents received for {reference} | LOC={facility}",
        icon: "📋"
    }
];

export const sampleChecklistTemplates: Omit<ChecklistTemplate, 'id'>[] = [
    {
        name: "Forklift Daily Inspection (OSHA)",
        description: "Pre-shift inspection checklist for electric forklifts based on OSHA requirements.",
        category: "Safety",
        items: [
            { id: "1", label: "Check for any fluid leaks (oil, battery acid)", required: true, description: "Look under and around the forklift."},
            { id: "2", label: "Tires are in good condition (no large cuts, adequate pressure)", required: true },
            { id: "3", label: "Forks, mast, and overhead guard are not bent or damaged", required: true },
            { id: "4", label: "Battery is charged and connectors are not frayed", required: true },
            { id: "5", label: "Safety decals and labels are legible and in place", required: true },
            { id: "6", label: "Horn is working", required: true },
            { id: "7", label: "Brakes are functioning properly (test service and parking brake)", required: true },
            { id: "8", label: "Steering is responsive", required: true },
            { id: "9", label: "Lift/Tilt mechanism operates smoothly", required: true },
            { id: "10", label: "Lights (headlights, warning lights) are working", required: true },
            { id: "11", label: "Seatbelt is not damaged and latches securely", required: true },
            { id: "12", label: "Hour meter reading is functional", required: false }
        ]
    },
    {
        name: "Inbound Temperature Verification",
        description: "Checklist for receiving temperature-sensitive cargo.",
        category: "Receiving",
        items: [
            { id: "1", label: "Verify temperature range on shipping documents", required: true },
            { id: "2", label: "Check temperature recorder data for deviations", required: true },
            { id: "3", label: "Probe at least two boxes for internal temperature", required: true, description: "Use a calibrated thermometer."},
            { id: "4", label: "Inspect packaging for signs of thawing or damage", required: true },
            { id: "5", label: "Record ambient temperature of the truck/container", required: true },
            { id: "6", label: "Photograph temperature readings and product condition", required: false }
        ]
    },
    {
        name: "Hazardous Materials (Hazmat) Receiving",
        description: "Ensures compliance and safety when receiving dangerous goods.",
        category: "Receiving",
        items: [
            { id: "1", label: "Shipper's Declaration for Dangerous Goods is present and correct", required: true },
            { id: "2", label: "Labels and markings on packages match the declaration", required: true },
            { id: "3", label: "Packages are free from leaks, punctures, or damage", required: true },
            { id: "4", label: "Segregation requirements for incompatible materials are met", required: true, description: "Check IATA/IMDG segregation table if necessary."},
            { id: "5", label: "Emergency contact information is clearly visible", required: true },
            { id: "6", label: "Appropriate PPE is being used by handling staff", required: true }
        ]
    },
    {
        name: "Container Seal Verification",
        description: "Checklist for verifying container or trailer seal integrity upon arrival or departure.",
        category: "Shipping",
        items: [
            { id: "1", label: "Seal number on the container matches the shipping documents", required: true },
            { id: "2", label: "Inspect seal for any signs of tampering or damage", required: true, description: "Look for cut marks, glue, or scratches."},
            { id: "3", label: "Photograph the intact seal before breaking", required: true },
            { id: "4", label: "Record the seal number in the system", required: true },
            { id: "5", label: "(For Departure) A new high-security seal has been correctly applied", required: false },
            { id: "6", label: "(For Departure) Photograph the new, applied seal and record its number", required: false }
        ]
    }
];


// Note: Forklifts are part of the 'devices' collection now
export const sampleForklifts: Omit<Forklift, 'id'>[] = [];

    

    
