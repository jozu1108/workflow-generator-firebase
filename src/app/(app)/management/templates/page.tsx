
'use client';

import { useState } from 'react';
import { Plus, MoreHorizontal, Search, FileText, FilePlus } from 'lucide-react';
import { Header } from '@/components/common/Header';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, deleteDoc } from 'firebase/firestore';
import type { DocumentTemplate } from '@/lib/definitions';
import { TemplateDialog } from './TemplateDialog';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { useRouter } from 'next/navigation';


export default function TemplatesPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<DocumentTemplate | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<DocumentTemplate | null>(null);
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();
  
  const firestore = useFirestore();
  const templatesQuery = useMemoFirebase(() => 
    firestore ? collection(firestore, 'document_templates') : null,
    [firestore]
  );
  
  const { data: templates, isLoading } = useCollection<DocumentTemplate>(templatesQuery);

  const filteredTemplates = templates?.filter(template => 
    template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (template.description && template.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleEdit = (template: DocumentTemplate) => {
    setSelectedTemplate(template);
    setDialogOpen(true);
  };

  const handleAddNew = () => {
    router.push('/management/templates/new');
  };

  const handleDelete = (template: DocumentTemplate) => {
    setTemplateToDelete(template);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (templateToDelete && firestore) {
      try {
        await deleteDoc(doc(firestore, 'document_templates', templateToDelete.id));
        toast({
          title: "Success",
          description: "Template deleted successfully.",
        });
      } catch (e: any) {
         toast({
          variant: "destructive",
          title: "Error",
          description: e.message || 'An unknown error occurred.',
        });
      }
      setDeleteDialogOpen(false);
      setTemplateToDelete(null);
    }
  };
  
  return (
    <div className="flex flex-col h-full">
      <Header
        title="Document Templates"
        description="Manage templates for AI-powered data extraction."
      >
        <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <Button asChild>
                <Link href="/management/templates/new" target="_blank">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Template
                </Link>
            </Button>
        </div>
      </Header>
      <main className="flex-1 p-4 md:p-6">
        {isLoading ? (
            <p>Loading templates...</p>
        ) : filteredTemplates && filteredTemplates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredTemplates?.map(template => (
                <Card key={template.id}>
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div className="p-3 bg-primary/10 rounded-lg text-primary">
                            <FileText className="h-6 w-6" />
                        </div>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(template)}>Edit</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(template)}>Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </CardHeader>
                <CardContent>
                    <CardTitle>{template.name}</CardTitle>
                    <CardDescription className="mt-1 h-10 line-clamp-2">{template.description}</CardDescription>
                    <div className="mt-4">
                        <h4 className="text-xs font-semibold text-muted-foreground mb-2">Fields to Extract</h4>
                        <div className="flex flex-wrap gap-1">
                            {template.fields.slice(0, 3).map(field => (
                                <Badge key={field.id} variant="secondary">{field.label}</Badge>
                            ))}
                            {template.fields.length > 3 && <Badge variant="outline">+{template.fields.length - 3} more</Badge>}
                        </div>
                    </div>
                </CardContent>
                </Card>
            ))}
            </div>
        ) : (
             <div className="text-center py-16">
                <div className="mx-auto bg-secondary p-4 rounded-full w-fit mb-4">
                    <FilePlus className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold">No Templates Yet</h3>
                <p className="text-muted-foreground mt-2">Create your first document template to start extracting data with AI.</p>
                <Button asChild className="mt-4">
                    <Link href="/management/templates/new" target="_blank">
                        <Plus className="mr-2 h-4 w-4" />
                        Create Template
                    </Link>
                </Button>
             </div>
        )}
      </main>

      <TemplateDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        template={selectedTemplate}
      />
      
       <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the 
              <span className="font-semibold"> {templateToDelete?.name} </span> 
              template.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
