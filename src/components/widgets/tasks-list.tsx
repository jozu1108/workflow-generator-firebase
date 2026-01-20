"use client"

import { useState, useMemo } from "react"
import {
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Package,
  PackageOpen,
  Forklift,
  PackageCheck,
  ClipboardCheck,
  ArrowDownToLine,
  ArrowUpFromLine,
  LayoutGrid,
  List,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import type { Task } from "@/lib/definitions"

interface TasksListProps {
  value?: any
  onChange?: (value: any) => void
  label?: string
  onTaskSelect?: (taskId: string) => void
  settings?: {
    showOperationCategories?: boolean
    showStatusTabs?: boolean
    showPriority?: boolean
    showAssignee?: boolean
  }
}

// Mock tasks data - in production, this would come from a database
const mockTasks: Task[] = [
  {
    id: "task-1",
    workflowId: "wf-1",
    workflowName: "Fast Shipping",
    workflowType: "unload",
    status: "pending",
    priority: "high",
    assignedTo: "Ralph Chery",
    orgId: "org-default",
    branchId: "branch-default",
    warehouseId: "warehouse-default",
    createdAt: new Date("2025-07-01T12:02:12"),
    updatedAt: new Date("2025-07-01T12:02:12"),
    data: { carrier: "Old Dominion", itemCount: 28, door: "Door 12" },
  },
  {
    id: "task-2",
    workflowId: "wf-2",
    workflowName: "Two Brothers",
    workflowType: "unload",
    status: "pending",
    priority: "medium",
    assignedTo: "Ralph Chery",
    orgId: "org-default",
    branchId: "branch-default",
    warehouseId: "warehouse-default",
    createdAt: new Date("2025-07-01T12:03:14"),
    updatedAt: new Date("2025-07-01T12:03:14"),
    data: { carrier: "FedEx Freight", itemCount: 3, door: "Door 12" },
  },
  {
    id: "task-3",
    workflowId: "wf-3",
    workflowName: "Morning Delivery",
    workflowType: "receive",
    status: "in-progress",
    priority: "urgent",
    assignedTo: "Mike Johnson",
    orgId: "org-default",
    branchId: "branch-default",
    warehouseId: "warehouse-default",
    createdAt: new Date(Date.now() - 1000 * 60 * 30),
    updatedAt: new Date(Date.now() - 1000 * 60 * 15),
    data: { carrier: "UPS", itemCount: 45, door: "Receiving Bay 1" },
  },
  {
    id: "task-4",
    workflowId: "wf-4",
    workflowName: "Warehouse Putaway",
    workflowType: "putaway",
    status: "pending",
    priority: "low",
    assignedTo: "Sarah Williams",
    orgId: "org-default",
    branchId: "branch-default",
    warehouseId: "warehouse-default",
    createdAt: new Date(Date.now() - 1000 * 60 * 45),
    updatedAt: new Date(Date.now() - 1000 * 60 * 45),
    data: { zone: "Zone A", itemCount: 12 },
  },
  {
    id: "task-5",
    workflowId: "wf-5",
    workflowName: "Afternoon Load",
    workflowType: "load",
    status: "completed",
    priority: "high",
    assignedTo: "John Davis",
    orgId: "org-default",
    branchId: "branch-default",
    warehouseId: "warehouse-default",
    createdAt: new Date(Date.now() - 1000 * 60 * 90),
    updatedAt: new Date(Date.now() - 1000 * 60 * 5),
    data: { carrier: "XPO Logistics", itemCount: 67, door: "Loading Bay 3" },
  },
  {
    id: "task-6",
    workflowId: "wf-6",
    workflowName: "Order Picking",
    workflowType: "pick",
    status: "in-progress",
    priority: "medium",
    assignedTo: "Emily Chen",
    orgId: "org-default",
    branchId: "branch-default",
    warehouseId: "warehouse-default",
    createdAt: new Date(Date.now() - 1000 * 60 * 20),
    updatedAt: new Date(Date.now() - 1000 * 60 * 10),
    data: { orderNumber: "ORD-1234", itemCount: 8 },
  },
  {
    id: "task-7",
    workflowId: "wf-7",
    workflowName: "Quality Check",
    workflowType: "inspect",
    status: "pending",
    priority: "high",
    orgId: "org-default",
    branchId: "branch-default",
    warehouseId: "warehouse-default",
    createdAt: new Date(Date.now() - 1000 * 60 * 15),
    updatedAt: new Date(Date.now() - 1000 * 60 * 15),
    data: { itemCount: 15, location: "QC Station 2" },
  },
  {
    id: "task-8",
    workflowId: "wf-8",
    workflowName: "Failed Verification",
    workflowType: "receive",
    status: "denied",
    priority: "high",
    orgId: "org-default",
    branchId: "branch-default",
    warehouseId: "warehouse-default",
    createdAt: new Date(Date.now() - 1000 * 60 * 120),
    updatedAt: new Date(Date.now() - 1000 * 60 * 115),
    data: { carrier: "FedEx Freight", reason: "ID verification failed" },
  },
]

const operationTypes = [
  { id: "all", label: "All Tasks", icon: ClipboardCheck, color: "bg-blue-500" },
  { id: "unload", label: "Unload", icon: ArrowDownToLine, color: "bg-orange-500" },
  { id: "receive", label: "Receive", icon: PackageOpen, color: "bg-green-500" },
  { id: "putaway", label: "Put Away", icon: Forklift, color: "bg-purple-500" },
  { id: "pick", label: "Pick", icon: PackageCheck, color: "bg-cyan-500" },
  { id: "load", label: "Load", icon: ArrowUpFromLine, color: "bg-indigo-500" },
  { id: "inspect", label: "Inspect", icon: Package, color: "bg-pink-500" },
]

export function TasksList({ value, onChange, label, onTaskSelect, settings }: TasksListProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("pending")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<"tiles" | "list">("tiles")

  const showOperationCategories = settings?.showOperationCategories ?? true
  const showStatusTabs = settings?.showStatusTabs ?? true
  const showPriority = settings?.showPriority ?? true
  const showAssignee = settings?.showAssignee ?? true

  const filteredTasks = useMemo(() => {
    return mockTasks.filter((task) => {
      const matchesSearch =
        task.workflowName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.workflowType.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.assignedTo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (task.data?.carrier && String(task.data.carrier).toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesStatus = statusFilter === "all" || task.status === statusFilter
      const matchesType = !selectedCategory || selectedCategory === "all" || task.workflowType === selectedCategory

      return matchesSearch && matchesStatus && matchesType
    })
  }, [searchQuery, statusFilter, selectedCategory])

  const taskCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    operationTypes.forEach((type) => {
      if (type.id === "all") {
        counts[type.id] = mockTasks.length
      } else {
        counts[type.id] = mockTasks.filter((task) => task.workflowType === type.id).length
      }
    })
    return counts
  }, [])

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategory(categoryId)
    setSearchQuery("")
    setStatusFilter("pending")
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedCategory(null)
  }

  const getStatusIcon = (status: Task["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-4 w-4" />
      case "in-progress":
        return <Clock className="h-4 w-4" />
      case "denied":
      case "cancelled":
        return <XCircle className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: Task["status"]) => {
    switch (status) {
      case "completed":
        return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
      case "in-progress":
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400"
      case "denied":
      case "cancelled":
        return "bg-red-500/10 text-red-700 dark:text-red-400"
      default:
        return "bg-amber-500/10 text-amber-700 dark:text-amber-400"
    }
  }

  const getPriorityColor = (priority: Task["priority"]) => {
    switch (priority) {
      case "urgent":
        return "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20"
      case "high":
        return "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20"
      case "medium":
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20"
      default:
        return "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/20"
    }
  }

  const formatTimeAgo = (date: Date) => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
    if (seconds < 60) return `${seconds}s ago`
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    return `${days}d ago`
  }

  const formatDateTime = (date: Date) => {
    return date.toLocaleString("en-US", {
      month: "numeric",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
  }

  const selectedCategoryData = operationTypes.find((type) => type.id === selectedCategory)

  return (
    <div className="space-y-3">
      {label && (
        <div className="flex items-center justify-between">
          <Label className="text-lg font-semibold">{label}</Label>
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            <Button
              variant={viewMode === "tiles" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("tiles")}
              className="h-8 px-3"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="h-8 px-3"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {showOperationCategories && (
        <>
          {viewMode === "tiles" && (
            <div className="grid grid-cols-2 gap-2">
              {operationTypes.map((type) => {
                const Icon = type.icon
                const count = taskCounts[type.id] || 0

                return (
                  <Card
                    key={type.id}
                    className="relative p-3 cursor-pointer transition-all hover:shadow-md hover:scale-105 active:scale-95"
                    onClick={() => handleCategoryClick(type.id)}
                  >
                    <div className="flex flex-col items-center gap-1.5 text-center">
                      <div className={`${type.color} p-2.5 rounded-full`}>
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-xs leading-tight">{type.label}</p>
                        {count > 0 && (
                          <Badge variant="secondary" className="mt-1 text-xs h-5">
                            {count}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}

          {viewMode === "list" && (
            <div className="space-y-2">
              {operationTypes.map((type) => {
                const Icon = type.icon
                const count = taskCounts[type.id] || 0

                return (
                  <Card
                    key={type.id}
                    className="p-3 cursor-pointer transition-all hover:shadow-md active:scale-[0.98]"
                    onClick={() => handleCategoryClick(type.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`${type.color} p-2 rounded-lg flex-shrink-0`}>
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">{type.label}</p>
                      </div>
                      {count > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          {count}
                        </Badge>
                      )}
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </>
      )}

      <Dialog open={isModalOpen} onOpenChange={handleCloseModal}>
        <DialogContent className="max-w-md max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedCategoryData && (
                <>
                  <div className={`${selectedCategoryData.color} p-2 rounded-lg`}>
                    <selectedCategoryData.icon className="h-5 w-5 text-white" />
                  </div>
                  <span>{selectedCategoryData.label}</span>
                  <Badge variant="secondary" className="ml-auto">
                    {filteredTasks.length} {filteredTasks.length === 1 ? "task" : "tasks"}
                  </Badge>
                </>
              )}
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by any of the task details"
                className="pl-9 h-11"
              />
            </div>

            {showStatusTabs && (
              <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="pending">Pending</TabsTrigger>
                  <TabsTrigger value="in-progress">In Progress</TabsTrigger>
                  <TabsTrigger value="completed">Completed</TabsTrigger>
                </TabsList>
              </Tabs>
            )}

            <div className="space-y-3">
              {filteredTasks.length === 0 ? (
                <Card className="p-12 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="p-4 bg-muted rounded-full">
                      <AlertCircle className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-semibold text-lg mb-1">No tasks found</p>
                      <p className="text-sm text-muted-foreground">Try adjusting your filters or search query</p>
                    </div>
                  </div>
                </Card>
              ) : (
                filteredTasks.map((task) => {
                  const operationType = operationTypes.find((t) => t.id === task.workflowType)
                  const OperationIcon = operationType?.icon || Package

                  return (
                    <Card
                      key={task.id}
                      className="p-4 hover:shadow-md transition-all cursor-pointer border-l-4"
                      style={{
                        borderLeftColor:
                          task.status === "completed"
                            ? "rgb(16 185 129)"
                            : task.status === "in-progress"
                              ? "rgb(59 130 246)"
                              : task.status === "denied"
                                ? "rgb(239 68 68)"
                                : "rgb(245 158 11)",
                      }}
                      onClick={() => {
                        onTaskSelect?.(task.id)
                        handleCloseModal()
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`${operationType?.color || "bg-gray-500"} p-2 rounded-lg flex-shrink-0`}>
                          <OperationIcon className="h-5 w-5 text-white" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-base mb-1 truncate">{task.workflowName}</h3>
                              {showAssignee && task.assignedTo && (
                                <p className="text-sm text-muted-foreground">{task.assignedTo}</p>
                              )}
                            </div>
                            <div
                              className={`flex items-center gap-1 px-2 py-1 rounded-md ${getStatusColor(task.status)}`}
                            >
                              {getStatusIcon(task.status)}
                              <span className="text-xs font-medium capitalize">{task.status.replace("-", " ")}</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            {task.data?.itemCount && (
                              <div className="flex items-center gap-1 text-sm">
                                <Package className="h-3.5 w-3.5 text-muted-foreground" />
                                <span className="font-semibold">{task.data.itemCount}</span>
                              </div>
                            )}
                            {task.data?.door && (
                              <Badge variant="outline" className="text-xs">
                                {task.data.door}
                              </Badge>
                            )}
                            {task.data?.carrier && (
                              <Badge variant="outline" className="text-xs">
                                {task.data.carrier}
                              </Badge>
                            )}
                            {showPriority && (
                              <Badge variant="outline" className={`text-xs ${getPriorityColor(task.priority)}`}>
                                {task.priority}
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            <span>{formatDateTime(task.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  )
                })
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
