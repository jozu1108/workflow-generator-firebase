
"use client"

import React, { useRef, useState } from "react"
import SignatureCanvas from "react-signature-canvas"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Eraser, Save, Undo } from "lucide-react"

interface SignaturePadProps {
  value?: string // base64 encoded image
  onChange: (signature: string | undefined) => void
  label?: string
  required?: boolean
}

export function SignaturePad({ value, onChange, label = "Signature", required }: SignaturePadProps) {
  const sigCanvas = useRef<SignatureCanvas>(null)
  const [hasSigned, setHasSigned] = useState(false)

  const clear = () => {
    sigCanvas.current?.clear()
    setHasSigned(false)
    onChange(undefined)
  }

  const save = () => {
    if (sigCanvas.current?.isEmpty()) {
      alert("Please provide a signature first.")
      return
    }
    const signatureImage = sigCanvas.current?.getTrimmedCanvas().toDataURL("image/png")
    onChange(signatureImage)
  }

  const handleEnd = () => {
    if (!sigCanvas.current?.isEmpty()) {
      setHasSigned(true)
    }
  }

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </Label>
      <div className="relative w-full aspect-[2/1] border-2 border-dashed rounded-lg bg-secondary/50">
        <SignatureCanvas
          ref={sigCanvas}
          penColor="black"
          canvasProps={{ className: "w-full h-full rounded-lg" }}
          onEnd={handleEnd}
        />
        {value && (
          <div className="absolute inset-0 bg-white p-2">
            <img src={value} alt="Saved Signature" className="w-full h-full object-contain" />
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={clear} className="flex-1">
          <Eraser className="h-4 w-4 mr-2" />
          Clear
        </Button>
        <Button onClick={save} className="flex-1" disabled={!hasSigned || !!value}>
          <Save className="h-4 w-4 mr-2" />
          Save
        </Button>
      </div>
    </div>
  )
}
