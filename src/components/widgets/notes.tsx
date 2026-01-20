"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import {
  MessageSquare,
  Reply,
  Paperclip,
  Camera,
  Send,
  MoreVertical,
  Edit,
  Trash2,
  Pin,
  FileText,
  X,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import type { Note, NoteAttachment } from "@/lib/definitions"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription, AlertTitle } from "../ui/alert"

interface NotesProps {
  value?: Note[]
  onChange?: (notes: Note[]) => void
  label?: string
  required?: boolean
  settings?: {
    allowAttachments?: boolean
    allowPhotoCapture?: boolean
    maxAttachmentSize?: number // in MB
    allowedFileTypes?: string[]
    showTimestamps?: boolean
    allowEditing?: boolean
    allowPinning?: boolean
  }
}

export function Notes({ value = [], onChange, label, required, settings }: NotesProps) {
  const [notes, setNotes] = useState<Note[]>(value)
  const [newNoteContent, setNewNoteContent] = useState("")
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState("")
  const [editingNote, setEditingNote] = useState<string | null>(null)
  const [editContent, setEditContent] = useState("")
  const [attachments, setAttachments] = useState<NoteAttachment[]>([])
  const [showCamera, setShowCamera] = useState(false)
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const { toast } = useToast();

  // Sync local state when value prop changes from parent
  useEffect(() => {
    setNotes(value);
  }, [value]);

  const currentUser = {
    id: "current-user",
    name: "Current User",
    avatar: "https://picsum.photos/seed/current-user/40/40",
    role: "Warehouse Manager",
  }

  const {
    allowAttachments = true,
    allowPhotoCapture = true,
    maxAttachmentSize = 10,
    allowedFileTypes = ["image/*", "application/pdf", ".doc", ".docx", ".txt"],
    showTimestamps = true,
    allowEditing = true,
    allowPinning = true,
  } = settings || {}

  const updateNotes = (updatedNotes: Note[]) => {
    setNotes(updatedNotes)
    onChange?.(updatedNotes)
  }

  const addNote = (content: string, parentId?: string) => {
    if (!content.trim() && attachments.length === 0) return

    const newNote: Note = {
      id: `note-${Date.now()}-${Math.random()}`,
      author: currentUser,
      content: content.trim(),
      createdAt: new Date(),
      attachments: [...attachments],
      replies: [],
    }

    if (parentId) {
      const addReplyToNote = (notes: Note[]): Note[] => {
        return notes.map((note) => {
          if (note.id === parentId) {
            return { ...note, replies: [...note.replies, newNote] }
          }
          if (note.replies.length > 0) {
            return { ...note, replies: addReplyToNote(note.replies) }
          }
          return note
        })
      }
      updateNotes(addReplyToNote(notes))
    } else {
      updateNotes([...notes, newNote])
    }

    setNewNoteContent("")
    setReplyContent("")
    setReplyingTo(null)
    setAttachments([])
  }

  const editNote = (noteId: string, newContent: string) => {
    const updateNoteContent = (notes: Note[]): Note[] => {
      return notes.map((note) => {
        if (note.id === noteId) {
          return { ...note, content: newContent, updatedAt: new Date(), isEdited: true }
        }
        if (note.replies.length > 0) {
          return { ...note, replies: updateNoteContent(note.replies) }
        }
        return note
      })
    }
    updateNotes(updateNoteContent(notes))
    setEditingNote(null)
    setEditContent("")
  }

  const deleteNote = (noteId: string) => {
    const removeNote = (notes: Note[]): Note[] => {
      return notes.filter((note) => {
        if (note.id === noteId) return false
        if (note.replies.length > 0) {
          note.replies = removeNote(note.replies)
        }
        return true
      })
    }
    updateNotes(removeNote(notes))
  }

  const togglePin = (noteId: string) => {
    const updatePinStatus = (notes: Note[]): Note[] => {
      return notes.map((note) => {
        if (note.id === noteId) {
          return { ...note, isPinned: !note.isPinned }
        }
        if (note.replies.length > 0) {
          return { ...note, replies: updatePinStatus(note.replies) }
        }
        return note
      })
    }
    updateNotes(updatePinStatus(notes))
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach((file) => {
      if (file.size > maxAttachmentSize * 1024 * 1024) {
        alert(`File ${file.name} exceeds maximum size of ${maxAttachmentSize}MB`)
        return
      }

      const reader = new FileReader()
      reader.onloadend = () => {
        const attachment: NoteAttachment = {
          id: `attachment-${Date.now()}-${Math.random()}`,
          type: file.type.startsWith("image/") ? "image" : "document",
          url: reader.result as string,
          name: file.name,
          size: file.size,
          uploadedAt: new Date(),
        }
        setAttachments((prev) => [...prev, attachment])
      }
      reader.readAsDataURL(file)
    })
  }

  useEffect(() => {
    if (showCamera) {
      const getCameraPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          setHasCameraPermission(true);

          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Camera Access Denied',
            description: 'Please enable camera permissions in your browser settings to use this feature.',
          });
          setShowCamera(false);
        }
      };
      getCameraPermission();
    } else {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    }
  }, [showCamera, toast]);


  const capturePhoto = () => {
    if (!videoRef.current) return

    const canvas = document.createElement("canvas")
    canvas.width = videoRef.current.videoWidth
    canvas.height = videoRef.current.videoHeight
    const ctx = canvas.getContext("2d")
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0)
      const photoUrl = canvas.toDataURL("image/jpeg")

      const attachment: NoteAttachment = {
        id: `attachment-${Date.now()}-${Math.random()}`,
        type: "photo",
        url: photoUrl,
        name: `photo-${Date.now()}.jpg`,
        uploadedAt: new Date(),
      }
      setAttachments((prev) => [...prev, attachment])
    }

    setShowCamera(false);
  }

  const removeAttachment = (attachmentId: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== attachmentId))
  }

  const formatTimestamp = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return "Just now"
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days < 7) return `${days}d ago`
    return date.toLocaleDateString()
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const renderNote = (note: Note, depth = 0) => {
    const isEditing = editingNote === note.id
    const maxDepth = 5

    return (
      <div key={note.id} className={depth > 0 ? "ml-8 mt-4" : "mt-4"}>
        <Card className={`p-4 ${note.isPinned ? "border-primary" : ""}`}>
          <div className="flex gap-3">
            <Avatar className="h-8 w-8 flex-shrink-0">
              <AvatarImage src={note.author.avatar || "https://picsum.photos/seed/user-note/40/40"} />
              <AvatarFallback className="bg-primary/10 text-primary text-xs">
                {getInitials(note.author.name)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{note.author.name}</span>
                    {note.author.role && (
                      <Badge variant="outline" className="text-xs">
                        {note.author.role}
                      </Badge>
                    )}
                    {note.isPinned && (
                      <Badge variant="secondary" className="text-xs">
                        <Pin className="h-3 w-3 mr-1" />
                        Pinned
                      </Badge>
                    )}
                    {showTimestamps && (
                      <span className="text-xs text-muted-foreground">{formatTimestamp(note.createdAt)}</span>
                    )}
                    {note.isEdited && <span className="text-xs text-muted-foreground">(edited)</span>}
                  </div>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {allowEditing && note.author.id === currentUser.id && (
                      <DropdownMenuItem
                        onClick={() => {
                          setEditingNote(note.id)
                          setEditContent(note.content)
                        }}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                    )}
                    {allowPinning && (
                      <DropdownMenuItem onClick={() => togglePin(note.id)}>
                        <Pin className="h-4 w-4 mr-2" />
                        {note.isPinned ? "Unpin" : "Pin"}
                      </DropdownMenuItem>
                    )}
                    {note.author.id === currentUser.id && (
                      <DropdownMenuItem onClick={() => deleteNote(note.id)} className="text-destructive">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {isEditing ? (
                <div className="mt-2 space-y-2">
                  <Textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="min-h-[80px] resize-none"
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => editNote(note.id, editContent)}>
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingNote(null)
                        setEditContent("")
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="mt-2 text-sm whitespace-pre-wrap break-words">{note.content}</p>

                  {note.attachments.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {note.attachments.map((attachment) => (
                        <div key={attachment.id} className="relative group">
                          {attachment.type === "image" || attachment.type === "photo" ? (
                            <img
                              src={attachment.url || "https://picsum.photos/seed/attachment/96/96"}
                              alt={attachment.name}
                              className="h-24 w-24 object-cover rounded border"
                            />
                          ) : (
                            <div className="h-24 w-24 flex flex-col items-center justify-center border rounded bg-muted p-2">
                              <FileText className="h-8 w-8 text-muted-foreground" />
                              <span className="text-xs text-center truncate w-full mt-1">{attachment.name}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {depth < maxDepth && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2 h-7 text-xs"
                      onClick={() => {
                        setReplyingTo(note.id);
                        setAttachments([]);
                      }}
                    >
                      <Reply className="h-3 w-3 mr-1" />
                      Reply
                    </Button>
                  )}
                </>
              )}

              {replyingTo === note.id && (
                <div className="mt-3 space-y-2">
                  <Textarea
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder="Write a reply..."
                    className="min-h-[80px] resize-none"
                  />
                  {attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {attachments.map((attachment) => (
                        <div key={attachment.id} className="relative group">
                          {attachment.type === "image" || attachment.type === "photo" ? (
                            <img
                              src={attachment.url || "https://picsum.photos/seed/attachment-reply/64/64"}
                              alt={attachment.name}
                              className="h-16 w-16 object-cover rounded border"
                            />
                          ) : (
                            <div className="h-16 w-16 flex flex-col items-center justify-center border rounded bg-muted p-1">
                              <FileText className="h-6 w-6 text-muted-foreground" />
                              <span className="text-xs truncate w-full text-center">{attachment.name}</span>
                            </div>
                          )}
                          <Button
                            size="icon"
                            variant="destructive"
                            className="absolute -top-2 -right-2 h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => removeAttachment(attachment.id)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => addNote(replyContent, note.id)} disabled={!replyContent.trim() && attachments.length === 0}>
                      <Send className="h-3 w-3 mr-1" />
                      Reply
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setReplyingTo(null)}>
                      Cancel
                    </Button>
                    {allowAttachments && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => fileInputRef.current?.click()}
                          className="ml-auto"
                        >
                          <Paperclip className="h-3 w-3" />
                        </Button>
                        {allowPhotoCapture && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setShowCamera(true)}
                          >
                            <Camera className="h-3 w-3" />
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>

        {note.replies.length > 0 && (
          <div className="space-y-0">{note.replies.map((reply) => renderNote(reply, depth + 1))}</div>
        )}
      </div>
    )
  }

  const sortedNotes = [...notes].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1
    if (!a.isPinned && b.isPinned) return 1
    return b.createdAt.getTime() - a.createdAt.getTime()
  })

  return (
    <div className="space-y-4">
      {label && (
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-muted-foreground" />
          <Label className="text-lg font-semibold">
            {label}
            {required && <span className="text-destructive ml-1">*</span>}
          </Label>
        </div>
      )}

      {/* New Note Form */}
      <Card className="p-4">
        <div className="space-y-3">
          <Textarea
            value={newNoteContent}
            onChange={(e) => {
              setNewNoteContent(e.target.value);
              setReplyingTo(null);
            }}
            placeholder="Add a note..."
            className="min-h-[100px] resize-none"
          />

          {attachments.length > 0 && replyingTo === null && (
            <div className="flex flex-wrap gap-2">
              {attachments.map((attachment) => (
                <div key={attachment.id} className="relative group">
                  {attachment.type === "image" || attachment.type === "photo" ? (
                    <img
                      src={attachment.url || "https://picsum.photos/seed/attachment-new/80/80"}
                      alt={attachment.name}
                      className="h-20 w-20 object-cover rounded border"
                    />
                  ) : (
                    <div className="h-20 w-20 flex flex-col items-center justify-center border rounded bg-muted p-2">
                      <FileText className="h-8 w-8 text-muted-foreground" />
                      <span className="text-xs text-center truncate w-full mt-1">{attachment.name}</span>
                    </div>
                  )}
                  <Button
                    size="icon"
                    variant="destructive"
                    className="absolute -top-2 -right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => removeAttachment(attachment.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <Button
              onClick={() => addNote(newNoteContent)}
              disabled={!newNoteContent.trim() && attachments.length === 0}
            >
              <Send className="h-4 w-4 mr-2" />
              Add Note
            </Button>
            {allowAttachments && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept={allowedFileTypes.join(",")}
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button variant="outline" onClick={() => {
                  setReplyingTo(null);
                  fileInputRef.current?.click();
                }}>
                  <Paperclip className="h-4 w-4 mr-2" />
                  Attach
                </Button>
              </>
            )}
            {allowPhotoCapture && (
              <Button
                variant="outline"
                onClick={() => {
                  setReplyingTo(null);
                  setShowCamera(true);
                }}
              >
                <Camera className="h-4 w-4 mr-2" />
                Photo
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Notes List */}
      {sortedNotes.length > 0 ? (
        <div className="space-y-0">{sortedNotes.map((note) => renderNote(note))}</div>
      ) : (
        <Card className="p-8">
          <div className="text-center text-muted-foreground">
            <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No notes yet. Add the first note to get started.</p>
          </div>
        </Card>
      )}

      {/* Camera Dialog */}
      <Dialog
        open={showCamera}
        onOpenChange={(open) => {
          setShowCamera(open)
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Capture Photo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
              <video ref={videoRef} className="w-full aspect-video rounded-md" autoPlay muted />
              {hasCameraPermission === false && (
                <Alert variant="destructive" className="absolute bottom-4 left-4 right-4">
                  <AlertTitle>Camera Access Required</AlertTitle>
                  <AlertDescription>
                    Please allow camera access to use this feature.
                  </AlertDescription>
                </Alert>
              )}
            </div>
            <div className="flex gap-2 justify-center">
              <Button onClick={capturePhoto} disabled={!hasCameraPermission}>
                <Camera className="h-4 w-4 mr-2" />
                Capture
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowCamera(false)
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
