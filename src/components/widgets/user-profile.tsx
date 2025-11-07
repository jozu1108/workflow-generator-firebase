"use client"

import type React from "react"
import { useState } from "react"
import { User, Upload, Mail, Phone, MapPin, Briefcase } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface UserProfileProps {
  value?: any
  onChange?: (data: any) => void
  label?: string
  required?: boolean
}

export function UserProfile({ value, onChange, label, required }: UserProfileProps) {
  const [profileData, setProfileData] = useState({
    name: value?.name || "",
    email: value?.email || "",
    phone: value?.phone || "",
    role: value?.role || "",
    department: value?.department || "",
    location: value?.location || "",
    bio: value?.bio || "",
    avatar: value?.avatar || "",
  })
  const [avatarPreview, setAvatarPreview] = useState(profileData.avatar)
  const [isUploading, setIsUploading] = useState(false)

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setIsUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
          const dataUrl = reader.result as string;
          setAvatarPreview(dataUrl);
          updateProfile({ avatar: dataUrl });
          setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }
  }

  const updateProfile = (updates: Partial<typeof profileData>) => {
    const newData = { ...profileData, ...updates }
    setProfileData(newData)
    onChange?.(newData)
  }

  const getInitials = (name: string) => {
    if (!name) return "U"
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="space-y-6">
      {label && (
        <div className="flex items-center gap-2">
          <User className="h-5 w-5 text-muted-foreground" />
          <Label className="text-lg font-semibold">
            {label}
            {required && <span className="text-destructive ml-1">*</span>}
          </Label>
        </div>
      )}

      <Card className="p-6">
        <div className="space-y-6">
          {/* Avatar Section */}
          <div className="flex flex-col items-center gap-4">
            <Avatar className="h-32 w-32">
              <AvatarImage src={avatarPreview || ""} alt={profileData.name} />
              <AvatarFallback className="bg-primary/10 text-primary text-3xl">
                {getInitials(profileData.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <input
                type="file"
                id="profile-avatar-upload"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
                disabled={isUploading}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => document.getElementById("profile-avatar-upload")?.click()}
                disabled={isUploading}
              >
                <Upload className="h-4 w-4 mr-2" />
                {isUploading ? "Uploading..." : "Upload Photo"}
              </Button>
            </div>
          </div>

          {/* Profile Fields */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="profile-name" className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                Full Name {required && <span className="text-destructive">*</span>}
              </Label>
              <Input
                id="profile-name"
                value={profileData.name}
                onChange={(e) => updateProfile({ name: e.target.value })}
                placeholder="Enter your full name"
                required={required}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-email" className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                Email
              </Label>
              <Input
                id="profile-email"
                type="email"
                value={profileData.email}
                onChange={(e) => updateProfile({ email: e.target.value })}
                placeholder="your.email@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-phone" className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                Phone
              </Label>
              <Input
                id="profile-phone"
                type="tel"
                value={profileData.phone}
                onChange={(e) => updateProfile({ phone: e.target.value })}
                placeholder="+1 (555) 000-0000"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-role" className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                Role
              </Label>
              <Select value={profileData.role} onValueChange={(value) => updateProfile({ role: value })}>
                <SelectTrigger id="profile-role">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="warehouse-manager">Warehouse Manager</SelectItem>
                  <SelectItem value="forklift-operator">Forklift Operator</SelectItem>
                  <SelectItem value="dock-worker">Dock Worker</SelectItem>
                  <SelectItem value="supervisor">Supervisor</SelectItem>
                  <SelectItem value="driver">Driver</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-department">Department</Label>
              <Input
                id="profile-department"
                value={profileData.department}
                onChange={(e) => updateProfile({ department: e.target.value })}
                placeholder="e.g., Logistics, Operations"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-location" className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                Location
              </Label>
              <Input
                id="profile-location"
                value={profileData.location}
                onChange={(e) => updateProfile({ location: e.target.value })}
                placeholder="e.g., Warehouse A, Bay 5"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-bio">Bio</Label>
              <Textarea
                id="profile-bio"
                value={profileData.bio}
                onChange={(e) => updateProfile({ bio: e.target.value })}
                placeholder="Tell us about yourself..."
                className="min-h-[100px] resize-none"
              />
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
