"use client"

/**
 * Preset Selectors - Pre-configured EntitySelector components
 * These provide the same interface as the original specialized selectors
 * but use the unified EntitySelector under the hood.
 */

import { EntitySelector, type EntitySelectorSettings } from "./entity-selector"
import type { Carrier, Driver, Forklift, WarehouseDoor, Assignee, UserProfile } from "@/lib/definitions"
import { Truck, User, Users, Container, DoorOpen, UserCircle } from "lucide-react"

// ============================================================================
// CARRIER SELECTOR
// ============================================================================

const carrierSettings: EntitySelectorSettings<Carrier> = {
    collection: "carriers",
    displayField: "name",
    secondaryField: "contact",
    badgeField: "type",
    searchFields: ["name", "contact", "id"],
    statusFilter: { field: "status", values: ["active"] },
    title: "Select Carrier",
    description: "Search for a carrier or add a new one if not found",
    placeholder: "Search carriers...",
    emptyMessage: "No carriers found",
    allowCreate: true,
    createDefaults: { type: "freight", status: "active" },
    showFilters: true,
    filterOptions: [
        { label: "LTL", value: "ltl" },
        { label: "FTL", value: "ftl" },
        { label: "Parcel", value: "parcel" },
        { label: "Courier", value: "courier" },
    ],
    badgeColors: {
        ltl: "bg-blue-500/10 text-blue-500 border-blue-500/20",
        ftl: "bg-purple-500/10 text-purple-500 border-purple-500/20",
        parcel: "bg-orange-500/10 text-orange-500 border-orange-500/20",
        freight: "bg-green-500/10 text-green-500 border-green-500/20",
        courier: "bg-pink-500/10 text-pink-500 border-pink-500/20",
    },
}

interface CarrierSelectorPresetProps {
    value?: Carrier;
    onChange: (carrier: Carrier | undefined) => void;
    label?: string;
    required?: boolean;
    settings?: Partial<EntitySelectorSettings<Carrier>>;
}

export function CarrierSelectorPreset({
    value,
    onChange,
    label = "Carrier",
    required,
    settings = {},
}: CarrierSelectorPresetProps) {
    return (
        <EntitySelector<Carrier>
            value={value}
            onChange={(v) => onChange(v as Carrier | undefined)}
            label={label}
            required={required}
            icon={<Truck className="h-4 w-4 text-primary" />}
            settings={{ ...carrierSettings, ...settings }}
        />
    )
}

// ============================================================================
// DRIVER SELECTOR
// ============================================================================

const driverSettings: EntitySelectorSettings<Driver> = {
    collection: "drivers",
    displayField: "name",
    secondaryField: "licenseNumber",
    badgeField: "status",
    searchFields: ["name", "licenseNumber", "phone"],
    statusFilter: { field: "status", values: ["available", "on-duty"] },
    title: "Select Driver",
    description: "Search for a driver or add a new one",
    placeholder: "Search drivers...",
    emptyMessage: "No drivers found",
    allowCreate: true,
    createDefaults: { employmentType: "freelance", status: "available", carriers: [] },
    cascadeFrom: {
        field: "carriers",
        sourceField: "id",
        isArray: true,
    },
    showFilters: true,
    filterOptions: [
        { label: "Company", value: "company" },
        { label: "Freelance", value: "freelance" },
    ],
    badgeColors: {
        available: "bg-green-500/10 text-green-500 border-green-500/20",
        "on-duty": "bg-blue-500/10 text-blue-500 border-blue-500/20",
        "off-duty": "bg-gray-500/10 text-gray-500 border-gray-500/20",
    },
}

interface DriverSelectorPresetProps {
    value?: Driver;
    onChange: (driver: Driver | undefined) => void;
    label?: string;
    required?: boolean;
    selectedCarrier?: Carrier; // For cascade filtering
    settings?: Partial<EntitySelectorSettings<Driver>>;
}

export function DriverSelectorPreset({
    value,
    onChange,
    label = "Driver",
    required,
    selectedCarrier,
    settings = {},
}: DriverSelectorPresetProps) {
    return (
        <EntitySelector<Driver>
            value={value}
            onChange={(v) => onChange(v as Driver | undefined)}
            label={label}
            required={required}
            icon={<User className="h-4 w-4 text-primary" />}
            cascadeValue={selectedCarrier}
            settings={{
                ...driverSettings,
                ...settings,
                description: selectedCarrier
                    ? `Search for drivers who work for ${selectedCarrier.name}`
                    : driverSettings.description,
            }}
        />
    )
}

// ============================================================================
// FORKLIFT SELECTOR
// ============================================================================

const forkliftSettings: EntitySelectorSettings<Forklift> = {
    collection: "forklifts",
    displayField: "name",
    secondaryField: "capacity",
    badgeField: "status",
    searchFields: ["name", "id", "qrCode"],
    statusFilter: { field: "status", values: ["available"] },
    title: "Select Forklift",
    description: "Choose an available forklift for this operation",
    placeholder: "Search forklifts...",
    emptyMessage: "No forklifts available",
    allowCreate: false,
    showFilters: true,
    filterOptions: [
        { label: "Electric", value: "Electric" },
        { label: "Propane", value: "Propane" },
        { label: "Diesel", value: "Diesel" },
    ],
    badgeColors: {
        available: "bg-green-500/10 text-green-500 border-green-500/20",
        "in-use": "bg-blue-500/10 text-blue-500 border-blue-500/20",
        maintenance: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    },
}

interface ForkliftSelectorPresetProps {
    value?: Forklift;
    onChange: (forklift: Forklift | undefined) => void;
    label?: string;
    required?: boolean;
    settings?: Partial<EntitySelectorSettings<Forklift>>;
}

export function ForkliftSelectorPreset({
    value,
    onChange,
    label = "Forklift",
    required,
    settings = {},
}: ForkliftSelectorPresetProps) {
    return (
        <EntitySelector<Forklift>
            value={value}
            onChange={(v) => onChange(v as Forklift | undefined)}
            label={label}
            required={required}
            icon={<Container className="h-4 w-4 text-primary" />}
            settings={{ ...forkliftSettings, ...settings }}
        />
    )
}

// ============================================================================
// DOOR SELECTOR
// ============================================================================

const doorSettings: EntitySelectorSettings<WarehouseDoor> = {
    collection: "doors",
    displayField: "name",
    secondaryField: "location",
    badgeField: "status",
    searchFields: ["name", "id", "qrCode", "location"],
    statusFilter: { field: "status", values: ["available"] },
    title: "Select Door",
    description: "Choose a dock door for this operation",
    placeholder: "Search doors...",
    emptyMessage: "No doors available",
    allowCreate: false,
    showFilters: true,
    filterOptions: [
        { label: "Loading", value: "loading" },
        { label: "Unloading", value: "unloading" },
        { label: "Shipping", value: "shipping" },
        { label: "Receiving", value: "receiving" },
    ],
    badgeColors: {
        available: "bg-green-500/10 text-green-500 border-green-500/20",
        occupied: "bg-blue-500/10 text-blue-500 border-blue-500/20",
        maintenance: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    },
}

interface DoorSelectorPresetProps {
    value?: WarehouseDoor;
    onChange: (door: WarehouseDoor | undefined) => void;
    label?: string;
    required?: boolean;
    settings?: Partial<EntitySelectorSettings<WarehouseDoor>>;
}

export function DoorSelectorPreset({
    value,
    onChange,
    label = "Door",
    required,
    settings = {},
}: DoorSelectorPresetProps) {
    return (
        <EntitySelector<WarehouseDoor>
            value={value}
            onChange={(v) => onChange(v as WarehouseDoor | undefined)}
            label={label}
            required={required}
            icon={<DoorOpen className="h-4 w-4 text-primary" />}
            settings={{ ...doorSettings, ...settings }}
        />
    )
}

// ============================================================================
// ASSIGNEE SELECTOR (Multi-select)
// ============================================================================

const assigneeSettings: EntitySelectorSettings<Assignee> = {
    collection: "assignees",
    displayField: "name",
    secondaryField: "email",
    badgeField: "role",
    searchFields: ["name", "email", "id", "department"],
    statusFilter: { field: "status", values: ["active"] },
    title: "Select Assignees",
    description: "Select one or more people to assign to this task",
    placeholder: "Search assignees...",
    emptyMessage: "No assignees found",
    allowMultiple: true,
    allowCreate: false,
    showFilters: true,
    filterOptions: [
        { label: "Manager", value: "warehouse-manager" },
        { label: "Supervisor", value: "supervisor" },
        { label: "Operator", value: "forklift-operator" },
        { label: "Worker", value: "dock-worker" },
    ],
    badgeColors: {
        "warehouse-manager": "bg-purple-500/10 text-purple-500 border-purple-500/20",
        supervisor: "bg-blue-500/10 text-blue-500 border-blue-500/20",
        "forklift-operator": "bg-orange-500/10 text-orange-500 border-orange-500/20",
        "dock-worker": "bg-green-500/10 text-green-500 border-green-500/20",
        driver: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20",
        admin: "bg-pink-500/10 text-pink-500 border-pink-500/20",
    },
}

interface AssigneeSelectorPresetProps {
    value?: Assignee[];
    onChange: (assignees: Assignee[] | undefined) => void;
    label?: string;
    required?: boolean;
    maxAssignees?: number;
    settings?: Partial<EntitySelectorSettings<Assignee>>;
}

export function AssigneeSelectorPreset({
    value,
    onChange,
    label = "Assignees",
    required,
    maxAssignees,
    settings = {},
}: AssigneeSelectorPresetProps) {
    return (
        <EntitySelector<Assignee>
            value={value}
            onChange={(v) => onChange(v as Assignee[] | undefined)}
            label={label}
            required={required}
            icon={<Users className="h-4 w-4 text-primary" />}
            settings={{
                ...assigneeSettings,
                maxSelections: maxAssignees,
                description: maxAssignees
                    ? `Select up to ${maxAssignees} people`
                    : assigneeSettings.description,
                ...settings,
            }}
        />
    )
}

// ============================================================================
// USER SELECTOR
// ============================================================================

const userSettings: EntitySelectorSettings<UserProfile> = {
    collection: "users",
    displayField: "full_name",
    secondaryField: "email",
    badgeField: "job_title",
    searchFields: ["full_name", "email", "department", "job_title"],
    statusFilter: { field: "status", values: ["active"] },
    title: "Select User",
    description: "Search for a system user",
    placeholder: "Search users...",
    emptyMessage: "No users found",
    allowCreate: false,
    showFilters: true,
    filterOptions: [
        { label: "Admin", value: "admin" },
        { label: "Manager", value: "manager" },
        { label: "Supervisor", value: "supervisor" },
        { label: "Agent", value: "agent" },
    ],
    badgeColors: {
        admin: "bg-purple-500/10 text-purple-500 border-purple-500/20",
        manager: "bg-blue-500/10 text-blue-500 border-blue-500/20",
        supervisor: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20",
        agent: "bg-green-500/10 text-green-500 border-green-500/20",
        driver: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    },
}

interface UserSelectorPresetProps {
    value?: UserProfile;
    onChange: (user: UserProfile | undefined) => void;
    label?: string;
    required?: boolean;
    settings?: Partial<EntitySelectorSettings<UserProfile>>;
}

export function UserSelectorPreset({
    value,
    onChange,
    label = "User",
    required,
    settings = {},
}: UserSelectorPresetProps) {
    return (
        <EntitySelector<UserProfile>
            value={value}
            onChange={(v) => onChange(v as UserProfile | undefined)}
            label={label}
            required={required}
            icon={<UserCircle className="h-4 w-4 text-primary" />}
            settings={{ ...userSettings, ...settings }}
        />
    )
}

// ============================================================================
// EXPORTS
// ============================================================================

export {
    carrierSettings,
    driverSettings,
    forkliftSettings,
    doorSettings,
    assigneeSettings,
    userSettings,
}
