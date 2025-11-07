"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { User, Search, Plus, Camera, Loader2, CreditCard, X, Check, ScanLine } from "lucide-react"
import type { Driver, Carrier } from "@/lib/definitions"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription, AlertTitle } from "../ui/alert"


interface DriverSelectorProps {
  value?: Driver
  onChange: (driver: Driver | undefined) => void
  label?: string
  required?: boolean
  selectedCarrier?: Carrier // Filter drivers based on selected carrier
}

// Mock driver data
const initialDrivers: Driver[] = [
  {
    id: "DRV-001",
    name: "John Smith",
    licenseNumber: "CDL-123456",
    phone: "555-0101",
    email: "john.smith@email.com",
    employmentType: "company",
    carriers: ["CAR-001"], // Works for FedEx
    status: "available",
    cdlClass: "A",
  },
  {
    id: "DRV-002",
    name: "Sarah Johnson",
    licenseNumber: "CDL-234567",
    phone: "555-0102",
    email: "sarah.j@email.com",
    employmentType: "freelance",
    carriers: ["CAR-001", "CAR-002", "CAR-003"], // Works for multiple carriers
    status: "available",
    cdlClass: "A",
  },
  {
    id: "DRV-003",
    name: "Mike Williams",
    licenseNumber: "CDL-345678",
    phone: "555-0103",
    email: "mike.w@email.com",
    employmentType: "company",
    carriers: ["CAR-002"], // Works for UPS
    status: "on-duty",
    cdlClass: "B",
  },
  {
    id: "DRV-004",
    name: "Emily Davis",
    licenseNumber: "CDL-456789",
    phone: "555-0104",
    email: "emily.d@email.com",
    employmentType: "freelance",
    carriers: ["CAR-003", "CAR-004", "CAR-005"],
    status: "available",
    cdlClass: "A",
  },
  {
    id: "DRV-005",
    name: "Robert Brown",
    licenseNumber: "CDL-567890",
    phone: "555-0105",
    email: "robert.b@email.com",
    employmentType: "company",
    carriers: ["CAR-004"], // Works for J.B. Hunt
    status: "available",
    cdlClass: "A",
  },
  {
    id: "DRV-006",
    name: "Lisa Martinez",
    licenseNumber: "CDL-678901",
    phone: "555-0106",
    email: "lisa.m@email.com",
    employmentType: "freelance",
    carriers: ["CAR-001", "CAR-005", "CAR-006"],
    status: "off-duty",
    cdlClass: "B",
  },
  {
    id: "DRV-007",
    name: "David Wilson",
    licenseNumber: "CDL-789012",
    phone: "555-0107",
    email: "david.w@email.com",
    employmentType: "company",
    carriers: ["CAR-007"], // Works for Schneider National
    status: "available",
    cdlClass: "A",
  },
]

export function DriverSelector({ value, onChange, label = "Driver", required, selectedCarrier }: DriverSelectorProps) {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<string>("all")
  const [drivers, setDrivers] = useState<Driver[]>(initialDrivers)
  const { toast } = useToast()

  const [showLicenseScanner, setShowLicenseScanner] = useState(false)
  const [isCapturing, setIsCapturing] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [licensePreview, setLicensePreview] = useState<string | null>(null)
  const [extractedLicenseData, setExtractedLicenseData] = useState<any>(null)
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const filteredDrivers = drivers.filter((driver) => {
    const matchesSearch =
      driver.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      driver.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      driver.licenseNumber.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesType = filterType === "all" || driver.employmentType === filterType

    // Filter by selected carrier if provided
    const matchesCarrier = !selectedCarrier || driver.carriers.includes(selectedCarrier.id)

    const isAvailable = driver.status === "available" || driver.status === "on-duty"

    return matchesSearch && matchesType && matchesCarrier && isAvailable
  })

  const hasExactMatch = filteredDrivers.some((driver) => driver.name.toLowerCase() === searchQuery.toLowerCase())

  const handleSelect = (driver: Driver) => {
    onChange(driver)
    setOpen(false)
    setSearchQuery("")
  }

  const handleAddNew = () => {
    if (!searchQuery.trim()) return

    const newDriver: Driver = {
      id: `DRV-${String(drivers.length + 1).padStart(3, "0")}`,
      name: searchQuery.trim(),
      licenseNumber: "CDL-NEW",
      phone: "",
      email: "",
      employmentType: "freelance",
      carriers: selectedCarrier ? [selectedCarrier.id] : [],
      status: "available",
    }

    setDrivers([...drivers, newDriver])
    onChange(newDriver)
    setOpen(false)
    setSearchQuery("")
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "on-duty":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      case "off-duty":
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getEmploymentTypeColor = (type: string) => {
    return type === "company"
      ? "bg-purple-500/10 text-purple-500 border-purple-500/20"
      : "bg-orange-500/10 text-orange-500 border-orange-500/20"
  }
  
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        await videoRef.current.play();
        setIsCapturing(true);
        setHasCameraPermission(true);
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
       toast({
        variant: "destructive",
        title: "Camera Access Denied",
        description: "Please enable camera permissions in your browser settings to use this feature.",
      });
      setHasCameraPermission(false);
      setShowLicenseScanner(false);
    }
  };


  useEffect(() => {
    if (showLicenseScanner) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [showLicenseScanner]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setIsCapturing(false)
  }

  const captureAndProcessLicense = async () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas")
      canvas.width = videoRef.current.videoWidth
      canvas.height = videoRef.current.videoHeight
      const ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0)
        const imageData = canvas.toDataURL("image/jpeg")
        setLicensePreview(imageData)
        stopCamera()
        setIsProcessing(true)

        // Simulate AI OCR processing of driver's license
        setTimeout(() => {
          const mockLicenseData = {
            fullName: "John Michael Smith",
            licenseNumber: `CDL-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
            dateOfBirth: "1985-03-15",
            address: "123 Main St, Springfield, IL 62701",
            expirationDate: "2028-03-15",
            cdlClass: "A",
            endorsements: ["H", "N", "T"],
            restrictions: "None",
            state: "Illinois",
            photo: imageData,
          }
          setExtractedLicenseData(mockLicenseData)
          setIsProcessing(false)
        }, 2500)
      }
    }
  }

  const retakeLicense = () => {
    setLicensePreview(null)
    setExtractedLicenseData(null)
    startCamera()
  }

  const confirmLicenseData = () => {
    if (!extractedLicenseData) return

    const newDriver: Driver = {
      id: `DRV-${String(drivers.length + 1).padStart(3, "0")}`,
      name: extractedLicenseData.fullName,
      licenseNumber: extractedLicenseData.licenseNumber,
      phone: "",
      email: "",
      employmentType: "freelance",
      carriers: selectedCarrier ? [selectedCarrier.id] : [],
      status: "available",
      cdlClass: extractedLicenseData.cdlClass,
      dateOfBirth: extractedLicenseData.dateOfBirth,
      address: extractedLicenseData.address,
      licenseExpiration: extractedLicenseData.expirationDate,
      licensePhoto: extractedLicenseData.photo,
    }

    setDrivers([...drivers, newDriver])
    onChange(newDriver)
    setShowLicenseScanner(false)
    setOpen(false)
    setLicensePreview(null)
    setExtractedLicenseData(null)
  }

  const closeLicenseScanner = () => {
    stopCamera()
    setShowLicenseScanner(false)
    setLicensePreview(null)
    setExtractedLicenseData(null)
    setIsProcessing(false)
  }

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium flex items-center gap-2">
        <User className="h-4 w-4 text-primary" />
        {label}
        {required && <span className="text-destructive">*</span>}
        {selectedCarrier && <span className="text-xs text-muted-foreground">(for {selectedCarrier.name})</span>}
      </Label>

      <div className="flex items-center gap-2">
        <Dialog open={open} onOpenChange={setOpen}>
          {value ? (
            <DialogTrigger asChild>
              <button className="flex-1 text-left" onClick={() => setOpen(true)}>
                <div className="flex items-center gap-3 p-3 rounded-lg border-2 border-primary/20 bg-card hover:border-primary/40 transition-colors cursor-pointer">
                  <User className="h-5 w-5 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-base">{value.name}</div>
                    <div className="text-xs text-muted-foreground">License: {value.licenseNumber}</div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Badge className={getEmploymentTypeColor(value.employmentType)} variant="outline">
                      {value.employmentType}
                    </Badge>
                    <Badge className={getStatusColor(value.status)} variant="outline">
                      {value.status}
                    </Badge>
                  </div>
                </div>
              </button>
            </DialogTrigger>
          ) : (
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="flex-1 justify-start h-12 border-2 border-dashed hover:border-primary/50 hover:bg-primary/5 transition-all bg-transparent"
              >
                <User className="h-5 w-5 mr-2 text-muted-foreground" />
                <span className="text-sm">Select Driver</span>
              </Button>
            </DialogTrigger>
          )}

          <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Select Driver
                {selectedCarrier && (
                  <span className="text-sm font-normal text-muted-foreground">for {selectedCarrier.name}</span>
                )}
              </DialogTitle>
              <DialogDescription>
                {selectedCarrier
                  ? `Search for drivers who work for ${selectedCarrier.name} or add a new one`
                  : "Search for a driver, scan their license, or add a new one"}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 flex-1 overflow-auto p-1">
              <Button
                onClick={() => setShowLicenseScanner(true)}
                variant="outline"
                className="w-full h-auto p-4 border-2 border-dashed border-primary/50 bg-primary/5 hover:bg-primary/10 hover:border-primary"
              >
                <ScanLine className="h-5 w-5 mr-2 text-primary" />
                <div className="text-left flex-1">
                  <div className="font-semibold">Scan Driver's License</div>
                  <div className="text-xs text-muted-foreground">
                    Capture and extract driver information automatically
                  </div>
                </div>
              </Button>

              {/* Search */}
              <div className="space-y-3 sticky top-0 bg-background py-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search drivers..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>

                {/* Employment Type Filter */}
                <div className="flex gap-2 flex-wrap">
                  <span className="text-sm font-medium text-muted-foreground my-auto">Type:</span>
                  <Button
                    variant={filterType === "all" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setFilterType("all")}
                  >
                    All
                  </Button>
                  <Button
                    variant={filterType === "company" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setFilterType("company")}
                  >
                    Company
                  </Button>
                  <Button
                    variant={filterType === "freelance" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setFilterType("freelance")}
                  >
                    Freelance
                  </Button>
                </div>
              </div>

              {/* Add New Driver Button */}
              {searchQuery && !hasExactMatch && (
                <Button
                  onClick={handleAddNew}
                  className="w-full justify-start h-auto p-4 border-2 border-dashed border-primary/50 bg-primary/5 hover:bg-primary/10"
                  variant="outline"
                >
                  <Plus className="h-5 w-5 mr-2 text-primary" />
                  <div className="text-left">
                    <div className="font-semibold">Add "{searchQuery}"</div>
                    <div className="text-xs text-muted-foreground">Click to add this driver to the list</div>
                  </div>
                </Button>
              )}

              {/* Driver List */}
              <div className="space-y-2">
                {filteredDrivers.map((driver) => (
                  <button
                    key={driver.id}
                    onClick={() => handleSelect(driver)}
                    className="w-full p-4 rounded-lg border-2 hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <User className="h-5 w-5 text-primary" />
                          <span className="font-semibold">{driver.name}</span>
                          <Badge className={getEmploymentTypeColor(driver.employmentType)}>
                            {driver.employmentType}
                          </Badge>
                          <Badge className={getStatusColor(driver.status)}>{driver.status}</Badge>
                          {driver.cdlClass && (
                            <Badge variant="outline" className="bg-muted">
                              CDL Class {driver.cdlClass}
                            </Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                          <div>
                            <span className="font-medium">ID:</span> {driver.id}
                          </div>
                          <div>
                            <span className="font-medium">License:</span> {driver.licenseNumber}
                          </div>
                          <div>
                            <span className="font-medium">Phone:</span> {driver.phone}
                          </div>
                          {driver.email && (
                            <div>
                              <span className="font-medium">Email:</span> {driver.email}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {filteredDrivers.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No drivers found matching your search</p>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={showLicenseScanner} onOpenChange={setShowLicenseScanner}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              Scan Driver's License
            </DialogTitle>
            <DialogDescription>
              Capture the driver's license to automatically extract information for compliance and verification
            </DialogDescription>
          </DialogHeader>
          <Card className="overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm">
            <div className="relative aspect-[4/3] bg-muted/30">
               <video ref={videoRef} className={`absolute inset-0 h-full w-full object-cover ${ isCapturing && !licensePreview && !extractedLicenseData ? "block" : "hidden" }`} autoPlay playsInline muted />
              
               {hasCameraPermission === false && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Alert variant="destructive">
                            <AlertTitle>Camera Access Required</AlertTitle>
                            <AlertDescription>
                            Please allow camera access to use this feature.
                            </AlertDescription>
                        </Alert>
                    </div>
                )}
              
              {isCapturing && !licensePreview && !extractedLicenseData && hasCameraPermission && (
                <>
                  <div className="absolute inset-0 border-4 border-primary/50 pointer-events-none">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[70%] border-2 border-primary rounded-lg" />
                  </div>
                  <div className="absolute top-4 left-0 right-0 text-center">
                    <Badge className="bg-primary/90 text-primary-foreground">Align license within the frame</Badge>
                  </div>
                </>
              )}

              {hasCameraPermission === null && !licensePreview && !extractedLicenseData && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted/50">
                  <div className="text-center space-y-3">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                    <div className="text-sm font-medium">Starting camera...</div>
                    <div className="text-xs text-muted-foreground">Please allow camera access</div>
                  </div>
                </div>
              )}

              {/* Processing State */}
              {isProcessing && licensePreview && (
                <>
                  <img
                    src={licensePreview}
                    alt="License"
                    className="h-full w-full object-cover opacity-50"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
                    <div className="text-center space-y-3">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                      <div className="text-sm font-medium">Extracting driver information...</div>
                      <div className="text-xs text-muted-foreground">Using AI to read license details</div>
                    </div>
                  </div>
                </>
              )}

              {/* Extracted Data Display */}
              {extractedLicenseData && !isProcessing && (
                <div className="absolute inset-0 bg-background/95 backdrop-blur-sm p-6 overflow-auto">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-primary">
                      <Check className="h-5 w-5" />
                      <h3 className="font-semibold">License Information Extracted</h3>
                    </div>

                    {/* License Preview Thumbnail */}
                    <div className="relative w-full h-32 rounded-lg overflow-hidden border-2 border-border">
                      <img
                        src={licensePreview!}
                        alt="License"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Extracted Data */}
                    <div className="space-y-2 text-sm">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <span className="text-xs text-muted-foreground">Full Name</span>
                          <div className="font-semibold">{extractedLicenseData.fullName}</div>
                        </div>
                        <div className="space-y-1">
                          <span className="text-xs text-muted-foreground">License Number</span>
                          <div className="font-semibold">{extractedLicenseData.licenseNumber}</div>
                        </div>
                        <div className="space-y-1">
                          <span className="text-xs text-muted-foreground">Date of Birth</span>
                          <div className="font-medium">{extractedLicenseData.dateOfBirth}</div>
                        </div>
                        <div className="space-y-1">
                          <span className="text-xs text-muted-foreground">CDL Class</span>
                          <div className="font-medium">Class {extractedLicenseData.cdlClass}</div>
                        </div>
                        <div className="space-y-1 col-span-2">
                          <span className="text-xs text-muted-foreground">Address</span>
                          <div className="font-medium text-xs">{extractedLicenseData.address}</div>
                        </div>
                        <div className="space-y-1">
                          <span className="text-xs text-muted-foreground">Expiration Date</span>
                          <div className="font-medium">{extractedLicenseData.expirationDate}</div>
                        </div>
                        <div className="space-y-1">
                          <span className="text-xs text-muted-foreground">State</span>
                          <div className="font-medium">{extractedLicenseData.state}</div>
                        </div>
                        {extractedLicenseData.endorsements && extractedLicenseData.endorsements.length > 0 && (
                          <div className="space-y-1 col-span-2">
                            <span className="text-xs text-muted-foreground">Endorsements</span>
                            <div className="flex gap-1 flex-wrap">
                              {extractedLicenseData.endorsements.map((endorsement: string) => (
                                <Badge key={endorsement} variant="secondary" className="text-xs">
                                  {endorsement}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
             <div className="flex justify-center gap-3 pt-4 border-t">
                  <Button onClick={closeLicenseScanner} variant="outline" size="lg" className="gap-2">
                    <X className="h-5 w-5" />
                    Cancel
                  </Button>
                   <Button
                      onClick={captureAndProcessLicense}
                      size="lg"
                      disabled={!isCapturing || isProcessing}
                      className="gap-2 bg-gradient-to-r from-primary to-primary/80"
                    >
                      <Camera className="h-5 w-5" />
                      Capture
                    </Button>
                    <Button onClick={confirmLicenseData} size="lg" className="gap-2" disabled={!extractedLicenseData}>
                        <Check className="h-5 w-5" />
                        Add Driver
                    </Button>
            </div>
          </Card>
        </DialogContent>
      </Dialog>
    </div>
  )
}
