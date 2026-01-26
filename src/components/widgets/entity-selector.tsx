"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Search, Plus, Check, X, ChevronRight } from "lucide-react"
import { SelectorWrapper, type SelectorDisplayMode } from "./selector-wrapper"
import { useCollection } from "@/firebase/firestore/use-collection"
import { useFirestore, useMemoFirebase } from "@/firebase"
import { collection, query, where, Query, DocumentData } from "firebase/firestore"
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates"

// ============================================================================
// TYPES
// ============================================================================

export interface EntitySelectorSettings<T = any> {
    // Data Source
    collection: string;           // Firestore collection name
    displayField: keyof T & string;  // Field to show as main display
    secondaryField?: keyof T & string; // Optional secondary display field
    iconField?: keyof T & string;  // Field for icon/avatar
    badgeField?: keyof T & string; // Field to show as badge (e.g., type, status)

    // Filtering
    filterBy?: Record<string, any>; // Static filters { branchId: "xxx", status: "active" }
    searchFields?: string[];       // Fields to search across ["name", "code", "phone"]
    statusFilter?: {
        field: string;
        values: string[];           // e.g., ["active", "available"]
    };

    // Display
    title?: string;                // Dialog title
    placeholder?: string;          // Search placeholder
    emptyMessage?: string;         // Message when no items
    description?: string;          // Dialog description

    // Behavior
    allowMultiple?: boolean;       // Multi-select mode
    maxSelections?: number;        // Max items in multi-select
    allowCreate?: boolean;         // Show "Add new" button
    createDefaults?: Partial<T>;   // Default values for new items

    // Cascade Selection
    cascadeFrom?: {
        field: keyof T & string;     // Field to filter by (e.g., "carriers")
        sourceField?: string;        // Field from parent entity (default: "id")
        isArray?: boolean;           // Whether the field is an array
    };

    // Badge styling
    badgeColors?: Record<string, string>;

    // UI Options
    displayMode?: SelectorDisplayMode;
    fullScreen?: boolean;
    inline?: boolean;
    autoOpen?: boolean;
    isDesignerPreview?: boolean;
    showFilters?: boolean;
    filterOptions?: { label: string; value: string }[];
}

export interface EntitySelectorProps<T> {
    value?: T | T[];
    onChange: (value: T | T[] | undefined) => void;
    label?: string;
    required?: boolean;
    settings: EntitySelectorSettings<T>;
    icon?: React.ReactNode;
    cascadeValue?: any; // Value from parent selector to filter by
    renderItem?: (item: T, isSelected: boolean) => React.ReactNode;
    renderSelected?: (item: T) => React.ReactNode;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((acc, part) => acc?.[part], obj);
}

function matchesSearch(item: any, query: string, fields: string[]): boolean {
    if (!query) return true;
    const lowerQuery = query.toLowerCase();
    return fields.some(field => {
        const value = getNestedValue(item, field);
        return value?.toString().toLowerCase().includes(lowerQuery);
    });
}

function matchesCascade(item: any, cascadeValue: any, cascadeConfig?: EntitySelectorSettings['cascadeFrom']): boolean {
    if (!cascadeConfig || !cascadeValue) return true;
    const fieldValue = item[cascadeConfig.field];
    const sourceValue = cascadeConfig.sourceField
        ? getNestedValue(cascadeValue, cascadeConfig.sourceField)
        : cascadeValue.id ?? cascadeValue;

    if (cascadeConfig.isArray && Array.isArray(fieldValue)) {
        return fieldValue.includes(sourceValue);
    }
    return fieldValue === sourceValue;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function EntitySelector<T extends { id: string }>({
    value,
    onChange,
    label = "Select",
    required,
    settings,
    icon,
    cascadeValue,
    renderItem,
    renderSelected,
}: EntitySelectorProps<T>) {
    const [open, setOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterValue, setFilterValue] = useState<string>("all");

    const firestore = useFirestore();

    // Auto-open handling
    useEffect(() => {
        if (settings.autoOpen && !settings.isDesignerPreview) {
            setOpen(true);
        }
    }, [settings.autoOpen, settings.isDesignerPreview]);

    // Build Firestore query
    const firestoreQuery = useMemoFirebase(() => {
        if (!firestore || !settings.collection) return null;

        let q: Query<DocumentData> = collection(firestore, settings.collection);

        // Apply static filters
        if (settings.filterBy) {
            Object.entries(settings.filterBy).forEach(([field, val]) => {
                q = query(q, where(field, '==', val));
            });
        }

        return q;
    }, [firestore, settings.collection, settings.filterBy]);

    const { data: items, loading } = useCollection<T>(firestoreQuery);

    // Filter items
    const filteredItems = useMemo(() => {
        if (!items) return [];

        return items.filter(item => {
            // Search filter
            const searchFields = settings.searchFields || [settings.displayField];
            if (!matchesSearch(item, searchQuery, searchFields)) return false;

            // Status filter
            if (settings.statusFilter && filterValue !== "all") {
                const statusValue = (item as any)[settings.statusFilter.field];
                if (statusValue !== filterValue) return false;
            } else if (settings.statusFilter) {
                const statusValue = (item as any)[settings.statusFilter.field];
                if (!settings.statusFilter.values.includes(statusValue)) return false;
            }

            // Cascade filter
            if (!matchesCascade(item, cascadeValue, settings.cascadeFrom)) return false;

            return true;
        });
    }, [items, searchQuery, filterValue, cascadeValue, settings]);

    // Selection helpers
    const isMultiple = settings.allowMultiple;
    const selectedItems = useMemo(() => {
        if (!value) return [];
        return Array.isArray(value) ? value : [value];
    }, [value]);

    const isSelected = useCallback((item: T) => {
        return selectedItems.some(s => s.id === item.id);
    }, [selectedItems]);

    const hasExactMatch = useMemo(() => {
        return filteredItems.some(item =>
            (item as any)[settings.displayField]?.toLowerCase() === searchQuery.toLowerCase()
        );
    }, [filteredItems, searchQuery, settings.displayField]);

    // Handlers
    const handleSelect = useCallback((item: T) => {
        if (isMultiple) {
            const newSelected = isSelected(item)
                ? selectedItems.filter(s => s.id !== item.id)
                : [...selectedItems, item];

            if (settings.maxSelections && newSelected.length > settings.maxSelections) {
                return; // Exceeded max
            }
            onChange(newSelected.length > 0 ? newSelected : undefined);
        } else {
            onChange(item);
            setOpen(false);
            setSearchQuery("");
        }
    }, [isMultiple, isSelected, selectedItems, settings.maxSelections, onChange]);

    const handleAddNew = useCallback(async () => {
        if (!searchQuery.trim() || !firestore) return;

        const newItem: any = {
            [settings.displayField]: searchQuery.trim(),
            ...settings.createDefaults,
        };

        const docRef = await addDocumentNonBlocking(
            collection(firestore, settings.collection),
            newItem
        );

        const newItemWithId = { ...newItem, id: docRef.id } as T;

        if (isMultiple) {
            onChange([...selectedItems, newItemWithId]);
        } else {
            onChange(newItemWithId);
            setOpen(false);
        }
        setSearchQuery("");
    }, [searchQuery, firestore, settings, isMultiple, selectedItems, onChange]);

    const handleRemove = useCallback((itemId: string, e?: React.MouseEvent) => {
        e?.stopPropagation();
        if (isMultiple) {
            const newSelected = selectedItems.filter(s => s.id !== itemId);
            onChange(newSelected.length > 0 ? newSelected : undefined);
        } else {
            onChange(undefined);
        }
    }, [isMultiple, selectedItems, onChange]);

    // Badge color helper
    const getBadgeColor = useCallback((val: string) => {
        if (settings.badgeColors?.[val]) return settings.badgeColors[val];
        // Default colors based on common values
        const defaults: Record<string, string> = {
            active: "bg-green-500/10 text-green-500 border-green-500/20",
            available: "bg-green-500/10 text-green-500 border-green-500/20",
            inactive: "bg-gray-500/10 text-gray-500 border-gray-500/20",
            maintenance: "bg-orange-500/10 text-orange-500 border-orange-500/20",
            occupied: "bg-blue-500/10 text-blue-500 border-blue-500/20",
            "in-use": "bg-blue-500/10 text-blue-500 border-blue-500/20",
        };
        return defaults[val] || "bg-muted text-muted-foreground";
    }, [settings.badgeColors]);

    // Default item renderer
    const defaultRenderItem = useCallback((item: T, selected: boolean) => {
        const displayValue = (item as any)[settings.displayField];
        const secondaryValue = settings.secondaryField
            ? (item as any)[settings.secondaryField]
            : null;
        const badgeValue = settings.badgeField
            ? (item as any)[settings.badgeField]
            : null;

        return (
            <button
                onClick={() => handleSelect(item)}
                className={`w-full px-3 py-2.5 rounded-lg border transition-all text-left flex items-center gap-3 ${selected
                        ? "border-primary bg-primary/5"
                        : "hover:border-primary/50 hover:bg-primary/5"
                    }`}
            >
                {isMultiple && <Checkbox checked={selected} className="flex-shrink-0" />}
                {icon && <div className="flex-shrink-0">{icon}</div>}
                <div className="flex-1 min-w-0">
                    <span className="font-medium">{displayValue}</span>
                    {secondaryValue && (
                        <span className="text-muted-foreground ml-1.5 text-sm">• {secondaryValue}</span>
                    )}
                </div>
                {badgeValue && (
                    <Badge className={`${getBadgeColor(badgeValue)} text-xs flex-shrink-0`}>
                        {badgeValue.toString().toUpperCase()}
                    </Badge>
                )}
                {!isMultiple && selected && <Check className="h-4 w-4 text-primary" />}
            </button>
        );
    }, [settings, icon, isMultiple, handleSelect, getBadgeColor]);

    // Default selected renderer
    const defaultRenderSelected = useCallback((item: T) => {
        const displayValue = (item as any)[settings.displayField];
        const badgeValue = settings.badgeField
            ? (item as any)[settings.badgeField]
            : null;

        return (
            <div className="flex items-center gap-3 p-3 rounded-lg border-2 border-primary/20 bg-card hover:border-primary/40 transition-colors cursor-pointer">
                {icon && <div className="flex-shrink-0">{icon}</div>}
                <div className="flex-1 min-w-0">
                    <span className="font-semibold text-base">{displayValue}</span>
                </div>
                {badgeValue && (
                    <Badge className={`${getBadgeColor(badgeValue)} flex-shrink-0`} variant="outline">
                        {badgeValue.toString().toUpperCase()}
                    </Badge>
                )}
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
        );
    }, [settings, icon, getBadgeColor]);

    // Render selected state
    const renderSelectedDisplay = () => {
        if (selectedItems.length === 0) {
            return (
                <Button
                    variant="outline"
                    className="w-full justify-start h-12 border-2 border-dashed hover:border-primary/50 hover:bg-primary/5 transition-all bg-transparent"
                    onClick={() => setOpen(true)}
                >
                    {icon && <span className="mr-2">{icon}</span>}
                    <span className="text-sm">{settings.placeholder || `Select ${label}`}</span>
                </Button>
            );
        }

        if (!isMultiple && selectedItems.length === 1) {
            return (
                <button className="w-full text-left" onClick={() => setOpen(true)}>
                    {renderSelected
                        ? renderSelected(selectedItems[0])
                        : defaultRenderSelected(selectedItems[0])}
                </button>
            );
        }

        // Multi-select display
        return (
            <button className="w-full text-left" onClick={() => setOpen(true)}>
                <div className="flex items-center gap-2 p-3 rounded-lg border-2 border-primary/20 bg-card hover:border-primary/40 transition-colors cursor-pointer flex-wrap">
                    {icon && <div className="flex-shrink-0">{icon}</div>}
                    {selectedItems.slice(0, 3).map((item, idx) => (
                        <Badge
                            key={item.id}
                            className="pl-2 pr-1 py-1 gap-1 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
                        >
                            {(item as any)[settings.displayField]}
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-4 w-4 p-0 hover:bg-transparent"
                                onClick={(e) => handleRemove(item.id, e)}
                            >
                                <X className="h-3 w-3" />
                            </Button>
                        </Badge>
                    ))}
                    {selectedItems.length > 3 && (
                        <Badge className="bg-primary text-primary-foreground">
                            +{selectedItems.length - 3}
                        </Badge>
                    )}
                </div>
            </button>
        );
    };

    // Dialog content
    const dialogContent = (
        <div className="space-y-4 flex-1 overflow-auto p-1">
            {/* Search */}
            <div className="space-y-3 sticky top-0 bg-background py-2">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder={settings.placeholder || `Search ${label.toLowerCase()}...`}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9"
                    />
                </div>

                {/* Filter buttons */}
                {settings.showFilters && settings.filterOptions && (
                    <div className="flex gap-2 flex-wrap">
                        <span className="text-sm font-medium text-muted-foreground my-auto">Filter:</span>
                        <Button
                            variant={filterValue === "all" ? "secondary" : "ghost"}
                            size="sm"
                            onClick={() => setFilterValue("all")}
                        >
                            All
                        </Button>
                        {settings.filterOptions.map(opt => (
                            <Button
                                key={opt.value}
                                variant={filterValue === opt.value ? "secondary" : "ghost"}
                                size="sm"
                                onClick={() => setFilterValue(opt.value)}
                            >
                                {opt.label}
                            </Button>
                        ))}
                    </div>
                )}
            </div>

            {/* Add New Button */}
            {searchQuery && !hasExactMatch && settings.allowCreate !== false && (
                <Button
                    onClick={handleAddNew}
                    className="w-full justify-start h-auto p-4 border-2 border-dashed border-primary/50 bg-primary/5 hover:bg-primary/10"
                    variant="outline"
                >
                    <Plus className="h-5 w-5 mr-2 text-primary" />
                    <div className="text-left">
                        <div className="font-semibold">Add "{searchQuery}"</div>
                        <div className="text-xs text-muted-foreground">
                            Click to add this {label.toLowerCase()} to the list
                        </div>
                    </div>
                </Button>
            )}

            {/* Multi-select: Show selected */}
            {isMultiple && selectedItems.length > 0 && (
                <div className="space-y-2">
                    <div className="text-sm font-medium text-muted-foreground">
                        Selected ({selectedItems.length}{settings.maxSelections ? `/${settings.maxSelections}` : ''})
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {selectedItems.map((item) => (
                            <Badge
                                key={item.id}
                                className="pl-2 pr-1 py-1 gap-1 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
                            >
                                {(item as any)[settings.displayField]}
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-4 w-4 p-0 hover:bg-transparent"
                                    onClick={(e) => handleRemove(item.id, e)}
                                >
                                    <X className="h-3 w-3" />
                                </Button>
                            </Badge>
                        ))}
                    </div>
                </div>
            )}

            {/* Item list */}
            <div className="space-y-1.5">
                {loading && (
                    <div className="text-center py-8 text-muted-foreground">Loading...</div>
                )}
                {!loading && filteredItems.map((item) => (
                    <div key={item.id}>
                        {renderItem
                            ? renderItem(item, isSelected(item))
                            : defaultRenderItem(item, isSelected(item))}
                    </div>
                ))}
                {!loading && filteredItems.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                        <p>{settings.emptyMessage || `No ${label.toLowerCase()} found`}</p>
                    </div>
                )}
            </div>

            {/* Multi-select: Done button */}
            {isMultiple && (
                <div className="flex justify-end gap-2 pt-4 border-t mt-auto">
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button onClick={() => setOpen(false)}>Done</Button>
                </div>
            )}
        </div>
    );

    return (
        <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
                {icon}
                {label}
                {required && <span className="text-destructive ml-1">*</span>}
                {cascadeValue && (
                    <span className="text-xs text-muted-foreground">
                        (for {(cascadeValue as any)[settings.displayField] || cascadeValue.name || 'selected'})
                    </span>
                )}
            </Label>

            {renderSelectedDisplay()}

            <SelectorWrapper
                open={open}
                onOpenChange={setOpen}
                title={settings.title || `Select ${label}`}
                description={settings.description || `Search and select a ${label.toLowerCase()}`}
                icon={icon}
                displayMode={settings.displayMode || "bottom-sheet"}
                fullScreen={settings.fullScreen}
                inline={settings.inline}
            >
                {dialogContent}
            </SelectorWrapper>
        </div>
    );
}

export default EntitySelector;
