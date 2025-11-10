
"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Loader2, Camera, X, Check, ScanLine, AlertCircle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "../ui/alert"
import { useToast } from "@/hooks/use-toast"
import { extractLicenseData } from "@/ai/flows/extract-license-data"
import { Label } from "../ui/label"
import { Input } from "../ui/input"

interface LicenseScannerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onScanComplete: (data: any) => void
}

export function LicenseScanner({ open, onOpenChange, onScanComplete }: LicenseScannerProps) {
  const { toast } = useToast()
  const [isCapturing, setIsCapturing] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [licensePreview, setLicensePreview] = useState<string | null>(null)
  const [extractedLicenseData, setExtractedLicenseData] = useState<any>(null)
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  
  const [manualData, setManualData] = useState({ fullName: '', licenseNumber: '' });


  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setIsCapturing(false)
  }, [])
  
  const startCamera = useCallback(async () => {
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
      setHasCameraPermission(false);
    }
  }, []);


  useEffect(() => {
    if (open) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [open, startCamera, stopCamera]);


  const captureAndProcessLicense = async () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas")
      canvas.width = videoRef.current.videoWidth
      canvas.height = videoRef.current.videoHeight
      const ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0)
        const photoDataUri = canvas.toDataURL("image/jpeg")
        setLicensePreview(photoDataUri)
        stopCamera()
        setIsProcessing(true)

        try {
            const result = await extractLicenseData({ photoDataUri });
            setExtractedLicenseData({ ...result, photo: photoDataUri });
        } catch (e: any) {
            toast({
                variant: 'destructive',
                title: 'AI Processing Failed',
                description: e.message || 'Could not extract data from the license image.'
            });
            retakeLicense();
        } finally {
            setIsProcessing(false)
        }
      }
    }
  }

  const retakeLicense = () => {
    setLicensePreview(null)
    setExtractedLicenseData(null)
    startCamera()
  }

  const confirmLicenseData = () => {
    onScanComplete(extractedLicenseData)
    closeScanner();
  }

  const handleManualSubmit = () => {
    if (manualData.fullName && manualData.licenseNumber) {
      onScanComplete(manualData);
      closeScanner();
    } else {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please provide both a name and license number.'
      });
    }
  };

  const closeScanner = () => {
    stopCamera()
    setLicensePreview(null)
    setExtractedLicenseData(null)
    setIsProcessing(false)
    onOpenChange(false)
  }

  return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ScanLine className="h-5 w-5 text-primary" />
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
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                      <Alert variant="destructive">
                          <AlertCircle className="h-4 w-4" />
                          <AlertTitle>Camera Access Denied</AlertTitle>
                          <AlertDescription>
                          Please enable camera permissions in your browser settings, or enter the information manually below.
                          </AlertDescription>
                      </Alert>
                      <Separator className="my-4" />
                      <div className="w-full space-y-4">
                        <h4 className="font-semibold text-center">Manual Entry</h4>
                        <div className="space-y-2">
                          <Label htmlFor="manual-name">Full Name</Label>
                          <Input id="manual-name" value={manualData.fullName} onChange={e => setManualData(d => ({...d, fullName: e.target.value}))} placeholder="John Doe" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="manual-license">License Number</Label>
                          <Input id="manual-license" value={manualData.licenseNumber} onChange={e => setManualData(d => ({...d, licenseNumber: e.target.value}))} placeholder="S12345678" />
                        </div>
                        <Button className="w-full" onClick={handleManualSubmit}>Submit Manually</Button>
                      </div>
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

                    <div className="relative w-full h-32 rounded-lg overflow-hidden border-2 border-border">
                      <img
                        src={licensePreview!}
                        alt="License"
                        className="w-full h-full object-cover"
                      />
                    </div>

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
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
             <div className="flex justify-center gap-3 pt-4 border-t">
                  <Button onClick={closeScanner} variant="outline" size="lg" className="gap-2">
                    <X className="h-5 w-5" />
                    Cancel
                  </Button>
                   {extractedLicenseData ? (
                        <>
                            <Button onClick={retakeLicense} size="lg" variant="secondary" className="gap-2">
                                <Camera className="h-5 w-5" />
                                Retake
                            </Button>
                            <Button onClick={confirmLicenseData} size="lg" className="gap-2">
                                <Check className="h-5 w-5" />
                                Add Driver
                            </Button>
                        </>
                    ) : (
                        <Button
                            onClick={captureAndProcessLicense}
                            size="lg"
                            disabled={!isCapturing || isProcessing}
                            className="gap-2 bg-gradient-to-r from-primary to-primary/80"
                            >
                            <Camera className="h-5 w-5" />
                            Capture
                        </Button>
                    )}
            </div>
          </Card>
        </DialogContent>
      </Dialog>
  )
}
