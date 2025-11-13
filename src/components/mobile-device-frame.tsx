
"use client"

import { cn } from "@/lib/utils"

interface MobileDeviceFrameProps {
  children: React.ReactNode
  className?: string
  device: {
    name: string
    width: number
    height: number
  }
}

export function MobileDeviceFrame({ children, className, device }: MobileDeviceFrameProps) {
  const frameWidth = device.width;
  const frameHeight = device.height;

  const frameBorderWidth = Math.max(8, Math.round(frameWidth / 25));
  const notchWidth = Math.round(frameWidth * 0.4);
  const notchHeight = Math.round(frameBorderWidth * 1.2);
  const frameColor = "bg-gray-900 dark:bg-gray-900"; // Consistent dark shell

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
        <div 
          className={cn(
            "relative rounded-[2rem] shadow-2xl transition-all duration-300 ease-in-out border",
            frameColor
          )}
          style={{
            width: `${frameWidth}px`,
            height: `${frameHeight}px`,
            borderWidth: `${frameBorderWidth}px`,
            borderColor: 'hsl(var(--border))'
          }}
        >
          <div 
            className={cn(
              "top-0 rounded-b-[1rem] left-1/2 -translate-x-1/2 absolute",
              frameColor
            )}
            style={{
                width: `${notchWidth}px`,
                height: `${notchHeight}px`,
            }}
          ></div>
          <div className={cn("h-[46px] w-[3px] absolute -left-[17px] top-[124px] rounded-l-lg", frameColor)} style={{left: `-${frameBorderWidth + 3}px`}}></div>
          <div className={cn("h-[46px] w-[3px] absolute -left-[17px] top-[178px] rounded-l-lg", frameColor)} style={{left: `-${frameBorderWidth + 3}px`}}></div>
          <div className={cn("h-[64px] w-[3px] absolute -right-[17px] top-[142px] rounded-r-lg", frameColor)} style={{right: `-${frameBorderWidth + 3}px`}}></div>
          <div className="relative rounded-[1.2rem] overflow-hidden w-full h-full bg-background">
            {children}
          </div>
        </div>
        <div className="text-center">
            <div className="font-medium">{device.name}</div>
            <div className="text-xs text-muted-foreground">{device.width} x {device.height} px</div>
        </div>
    </div>
  )
}
