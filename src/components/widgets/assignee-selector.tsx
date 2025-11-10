
"use client"

import type React from "react"
import { SelectorWrapper, type SelectorDisplayMode } from "./selector-wrapper"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Users, Search, X, User } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import type { Assignee } from "@/lib/definitions"

// Mock assignee data
const initialAssignees: Assignee[] = [
  {
    id: "ASG-001",
    name: "John Smith",
    email: "john.smith@warehouse.com",
    role: "warehouse-manager",
    department: "Operations",
    phone: "555-0101",
    status: "active",
  },
  {
    id: "ASG-002",
    name: "Sarah Johnson",
    email: "sarah.j@warehouse.com",
    role: "forklift-operator",
    department: "Operations",
    phone: "555-0102",
    status: "active",
  },
  {
    id: "ASG-003",
    name: "Mike Williams",
    email: "mike.w@warehouse.com",
    role: "dock-worker",
    department: "Receiving",
    phone: "555-0103",
    status: "active",
  },
  {
    id: "ASG-004",
    name: "Emily Davis",
    email: "emily.d@warehouse.com",
    role: "supervisor",
    department: "Shipping",
    phone: "555-0104",
    status: "active",
  },
  {
    id: "ASG-005",
    name: "Robert Brown",
    email: "robert.b@warehouse.com",
    role: "forklift-operator",
    department: "Operations",
    phone: "555-0105",
    status: "active",
  },
  {
    id: "ASG-006",
    name: "Lisa Martinez",
    email: "lisa.m@warehouse.com",
    role: "dock-worker",
    department: "Receiving",
    phone: "555-0106",
    status: "on-break",
  },
  {
    id: "ASG-007",
    name: "David Wilson",
    email: "david.w@warehouse.com",
    role: "driver",
    department: "Transportation",
    phone: "555-0107",
    status: "active",
  },
  {
    id: "ASG-008",
    name: "Jennifer Lee",
    email: "jennifer.l@warehouse.com",
    role: "admin",
    department: "Administration",
    phone: "555-0108",
    status: "active",
  },
]

interface AssigneeSelectorProps {
  value?: Assignee[]
  onChange: (assignees: Assignee[]) => void
  label?: string
  required?: boolean
  maxAssignees?: number
  settings?: {
    displayMode?: SelectorDisplayMode
    fullScreen?: boolean
    inline?: boolean
    autoOpen?: boolean
    isDesignerPreview?: boolean;
  }
}

export function AssigneeSelector({
  value = [],
  onChange,
  label = "Assignees",
  required,
  maxAssignees,
  settings,
}: AssigneeSelectorProps) {
  const [open, setOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterRole, setFilterRole] = useState<string>("all")
  const [assignees] = useState<Assignee[]>(initialAssignees)

  useEffect(() => {
    if (settings?.autoOpen && !settings?.isDesignerPreview) {
      setOpen(true)
    }
  }, [settings?.autoOpen, settings?.isDesignerPreview])

  const selectedAssignees = value || []

  const filteredAssignees = assignees.filter((assignee) => {
    const matchesSearch =
      assignee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      assignee.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      assignee.id.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesRole = filterRole === "all" || assignee.role === filterRole

    const isActive = assignee.status === "active"

    return matchesSearch && matchesRole && isActive
  })

  const handleToggleAssignee = (assignee: Assignee) => {
    const isSelected = selectedAssignees.some((a) => a.id === assignee.id)

    if (isSelected) {
      onChange(selectedAssignees.filter((a) => a.id !== assignee.id))
    } else {
      if (maxAssignees && selectedAssignees.length >= maxAssignees) {
        alert(`Maximum ${maxAssignees} assignees allowed`)
        return
      }
      onChange([...selectedAssignees, assignee])
    }
  }

  const handleRemoveAssignee = (assigneeId: string, e?: React.MouseEvent) => {
    e?.stopPropagation()
    onChange(selectedAssignees.filter((a) => a.id !== assigneeId))
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case "warehouse-manager":
        return "bg-purple-500/10 text-purple-500 border-purple-500/20"
      case "supervisor":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      case "forklift-operator":
        return "bg-orange-500/10 text-orange-500 border-orange-500/20"
      case "dock-worker":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "driver":
        return "bg-cyan-500/10 text-cyan-500 border-cyan-500/20"
      case "admin":
        return "bg-pink-500/10 text-pink-500 border-pink-500/20"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getRoleLabel = (role: string) => {
    return role
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  const getAssigneePillColor = (index: number) => {
    const colors = [
      "bg-blue-500/15 text-blue-600 border-blue-500/30",
      "bg-green-500/15 text-green-600 border-green-500/30",
      "bg-purple-500/15 text-purple-600 border-purple-500/30",
      "bg-orange-500/15 text-orange-600 border-orange-500/30",
      "bg-cyan-500/15 text-cyan-600 border-cyan-500/30",
      "bg-pink-500/15 text-pink-600 border-pink-500/30",
    ]
    return colors[index % colors.length]
  }

  const renderSelectedDisplay = () => {
    if (selectedAssignees.length === 0) {
      return (
        <Button
          variant="outline"
          className="w-full justify-start h-12 border-2 border-dashed hover:border-primary/50 hover:bg-primary/5 transition-all bg-transparent"
          onClick={() => setOpen(true)}
        >
          <Users className="h-5 w-5 mr-2 text-muted-foreground" />
          <span className="text-sm">Select Assignees</span>
        </Button>
      )
    }

    if (selectedAssignees.length === 1) {
      const assignee = selectedAssignees[0]
      return (
        <button className="w-full text-left" onClick={() => setDetailsOpen(true)}>
          <div className="flex items-center gap-3 p-3 rounded-lg border-2 border-primary/20 bg-card hover:border-primary/40 transition-colors cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              {assignee.avatar ? (
                <img
                  src={assignee.avatar || "/placeholder.svg"}
                  alt={assignee.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <User className="h-5 w-5 text-primary" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-base">{assignee.name}</div>
              <div className="text-xs text-muted-foreground truncate">{assignee.email}</div>
            </div>
            <Badge className={getRoleColor(assignee.role)} variant="outline">
              {getRoleLabel(assignee.role)}
            </Badge>
          </div>
        </button>
      )
    }

    const maxVisibleAssignees = 3
    const visibleAssignees = selectedAssignees.slice(0, maxVisibleAssignees)
    const remainingCount = selectedAssignees.length - maxVisibleAssignees

    return (
      <button className="w-full text-left" onClick={() => setDetailsOpen(true)}>
        <div className="flex items-center gap-2 p-3 rounded-lg border-2 border-primary/20 bg-card hover:border-primary/40 transition-colors cursor-pointer">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Users className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0 flex items-center gap-2 flex-wrap">
            {visibleAssignees.map((assignee, index) => (
              <Badge
                key={assignee.id}
                className={`${getAssigneePillColor(index)} hover:opacity-80 px-2 py-1 font-medium`}
                variant="outline"
              >
                {assignee.name}
              </Badge>
            ))}
            {remainingCount > 0 && (
              <Badge className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-2.5 py-1 font-semibold shadow-sm">
                +{remainingCount}
              </Badge>
            )}
          </div>
        </div>
      </button>
    )
  }

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium flex items-center gap-2">
        <Users className="h-4 w-4 text-primary" />
        {label}
        {required && <span className="text-destructive">*</span>}
        {maxAssignees && <span className="text-xs text-muted-foreground">(max {maxAssignees})</span>}
      </Label>

      {renderSelectedDisplay()}

      {/* Selection Modal */}
      <SelectorWrapper
        open={open}
        onOpenChange={setOpen}
        displayMode={settings?.displayMode}
        fullScreen={settings?.fullScreen}
        inline={settings?.inline}
        title="Select Assignees"
        description={
          maxAssignees
            ? `Select up to ${maxAssignees} people to assign to this task`
            : "Select one or more people to assign to this task"
        }
      >
        <div className="space-y-4 flex-1 overflow-auto flex flex-col">
          {/* Search */}
          <div className="space-y-3 p-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search assignees..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Role Filter */}
            <div className="flex gap-2 flex-wrap">
              <span className="text-sm font-medium text-muted-foreground my-auto">Role:</span>
              <Button
                variant={filterRole === "all" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setFilterRole("all")}
              >
                All
              </Button>
              <Button
                variant={filterRole === "warehouse-manager" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setFilterRole("warehouse-manager")}
              >
                Manager
              </Button>
              <Button
                variant={filterRole === "supervisor" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setFilterRole("supervisor")}
              >
                Supervisor
              </Button>
              <Button
                variant={filterRole === "forklift-operator" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setFilterRole("forklift-operator")}
              >
                Operator
              </Button>
              <Button
                variant={filterRole === "dock-worker" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setFilterRole("dock-worker")}
              >
                Worker
              </Button>
            </div>
          </div>

          {/* Selected Assignees */}
          {selectedAssignees.length > 0 && (
            <div className="space-y-2 p-1">
              <div className="text-sm font-medium text-muted-foreground">Selected ({selectedAssignees.length})</div>
              <div className="flex flex-wrap gap-2">
                {selectedAssignees.map((assignee) => (
                  <Badge
                    key={assignee.id}
                    className="pl-2 pr-1 py-1 gap-1 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
                  >
                    {assignee.name}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-4 w-4 p-0 hover:bg-transparent"
                      onClick={(e) => handleRemoveAssignee(assignee.id, e)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Assignee List */}
          <div className="space-y-2 flex-1 overflow-auto p-1">
            {filteredAssignees.map((assignee) => {
              const isSelected = selectedAssignees.some((a) => a.id === assignee.id)
              return (
                <button
                  key={assignee.id}
                  onClick={() => handleToggleAssignee(assignee)}
                  className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50 hover:bg-primary/5"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox checked={isSelected} className="mt-1" />
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          {assignee.avatar ? (
                            <img
                              src={assignee.avatar || "/placeholder.svg"}
                              alt={assignee.name}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <User className="h-4 w-4 text-primary" />
                          )}
                        </div>
                        <span className="font-semibold">{assignee.name}</span>
                        <Badge className={getRoleColor(assignee.role)} variant="outline">
                          {getRoleLabel(assignee.role)}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                        <div>
                          <span className="font-medium">Email:</span> {assignee.email}
                        </div>
                        {assignee.department && (
                          <div>
                            <span className="font-medium">Dept:</span> {assignee.department}
                          </div>
                        )}
                        {assignee.phone && (
                          <div>
                            <span className="font-medium">Phone:</span> {assignee.phone}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}

             {filteredAssignees.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                    <p>No assignees found matching your search</p>
                </div>
                )}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t mt-auto">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => setOpen(false)}>Done</Button>
        </div>
      </SelectorWrapper>

      {/* Details Modal */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Assigned To ({selectedAssignees.length})
            </DialogTitle>
            <DialogDescription>People assigned to this task</DialogDescription>
          </DialogHeader>

          <div className="space-y-3 max-h-[60vh] overflow-auto p-1">
            {selectedAssignees.map((assignee) => (
              <div key={assignee.id} className="flex items-start gap-3 p-3 rounded-lg border bg-card">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  {assignee.avatar ? (
                    <img
                      src={assignee.avatar || "/placeholder.svg"}
                      alt={assignee.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-5 w-5 text-primary" />
                  )}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="font-semibold">{assignee.name}</div>
                  <div className="text-sm text-muted-foreground">{assignee.email}</div>
                  <div className="flex gap-2 flex-wrap">
                    <Badge className={getRoleColor(assignee.role)} variant="outline">
                      {getRoleLabel(assignee.role)}
                    </Badge>
                    {assignee.department && (
                      <Badge variant="outline" className="bg-muted">
                        {assignee.department}
                      </Badge>
                    )}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => handleRemoveAssignee(assignee.id, e)}
                  className="flex-shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex justify-between gap-2 pt-4 border-t mt-auto">
            <Button variant="outline" onClick={() => { setDetailsOpen(false); setOpen(true); }}>
              Edit Assignees
            </Button>
            <Button onClick={() => setDetailsOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
