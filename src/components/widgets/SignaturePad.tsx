
"use client"

import React, { useRef, useState, useEffect } from "react"
import SignatureCanvas from "react-signature-canvas"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Eraser, Save, PenLine } from "lucide-react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"

interface SignatureValue {
  signatureDataUrl?: string;
  signerName?: string;
}

interface SignaturePadProps {
  value?: SignatureValue
  onChange: (value: SignatureValue | undefined) => void
  label?: string
  required?: boolean
  settings?: {
    disclaimerText?: string
    showDisclaimer?: boolean
    showNameInput?: boolean
    placeholderText?: string
    aspectRatio?: '2/1' | '3/1' | '4/1' | '16/9'
  }
}

export function SignaturePad({
  value,
  onChange,
  label = "Signature",
  required,
  settings = {},
}: SignaturePadProps) {
  const {
    disclaimerText,
    showDisclaimer = false,
    showNameInput = true,
    placeholderText = "Sign Here",
    aspectRatio = '2/1'
  } = settings;

  const sigCanvas = useRef<SignatureCanvas>(null)
  const [isSigned, setIsSigned] = useState(!!value?.signatureDataUrl)
  const [signerName, setSignerName] = useState(value?.signerName || '')
  
  const { theme } = useTheme()
  const penColor = theme === 'dark' ? 'white' : 'black';
  
  // This effect ensures that if the parent component clears the value,
  // the signature pad resets itself.
  useEffect(() => {
    if (!value?.signatureDataUrl) {
      sigCanvas.current?.clear();
      setIsSigned(false);
    }
    if (value?.signerName !== signerName) {
      setSignerName(value?.signerName || '');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value?.signatureDataUrl, value?.signerName]);


  const clear = () => {
    sigCanvas.current?.clear()
    setIsSigned(false)
    onChange({ signerName: value?.signerName })
  }

  const save = () => {
    if (sigCanvas.current?.isEmpty()) {
      alert("Please provide a signature first.")
      return
    }
    const signatureDataUrl = sigCanvas.current?.getTrimmedCanvas().toDataURL("image/png")
    onChange({ signatureDataUrl, signerName })
  }

  const handleEnd = () => {
    if (!sigCanvas.current?.isEmpty()) {
      setIsSigned(true)
    }
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSignerName(e.target.value)
    onChange({ signatureDataUrl: value?.signatureDataUrl, signerName: e.target.value })
  }

  return (
    <div className="space-y-4">
      <Label className="text-base font-semibold">
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </Label>
      
      {showDisclaimer && disclaimerText && (
        <ScrollArea className="max-h-24 w-full rounded-md border p-3 text-xs text-muted-foreground">
            {disclaimerText}
        </ScrollArea>
      )}

      <div className={cn("relative w-full border-2 border-dashed rounded-lg bg-secondary/50", `aspect-[${aspectRatio.replace('/',':')}]`)}>
        {!value?.signatureDataUrl ? (
            <>
                <SignatureCanvas
                    ref={sigCanvas}
                    penColor={penColor}
                    canvasProps={{ className: "w-full h-full rounded-lg" }}
                    onEnd={handleEnd}
                />
                {!isSigned && placeholderText && (
                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground pointer-events-none">
                        <PenLine className="h-6 w-6 mr-2"/>
                        <span>{placeholderText}</span>
                    </div>
                )}
            </>
        ) : (
          <div className="absolute inset-0 p-2 pointer-events-none">
            <img src={value.signatureDataUrl} alt="Saved Signature" className="w-full h-full object-contain" />
          </div>
        )}
      </div>

       {showNameInput && (
        <div className="space-y-2">
            <Label htmlFor="signer-name">Printed Name</Label>
            <Input 
                id="signer-name" 
                placeholder="Type your full name" 
                value={signerName} 
                onChange={handleNameChange}
            />
        </div>
      )}

      <div className="flex gap-2">
        <Button variant="outline" onClick={clear} className="flex-1">
          <Eraser className="h-4 w-4 mr-2" />
          Clear
        </Button>
        <Button onClick={save} className="flex-1" disabled={!isSigned || !!value?.signatureDataUrl}>
          <Save className="h-4 w-4 mr-2" />
          Save
        </Button>
      </div>
    </div>
  )
}
