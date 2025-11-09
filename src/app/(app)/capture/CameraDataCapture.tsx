'use client';

import { suggestFields, type SuggestionState } from './actions';
import { useActionState, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Camera, FileUp, Loader2, AlertCircle, Wand2, ArrowRight, Languages, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const packingSlipImage = PlaceHolderImages.find(img => img.id === 'packing-slip');

const initialState: SuggestionState = {};

function SubmitButton({ hasImage }: { hasImage: boolean }) {
  // Since useActionState is used, we can't get status from useFormStatus.
  // We'll manage pending state manually or rely on form's isSubmitting.
  // For this simple case, we'll just check `hasImage`. A full solution might need `useTransition`.
  return (
    <Button type="submit" disabled={!hasImage} className="w-full">
      {/* Pending state is now handled by the form's action state */}
      <Wand2 className="mr-2" />
      Get AI Suggestions
    </Button>
  );
}


const formSchema = z.object({}); // Dynamic schema

export default function CameraDataCapture() {
  const [state, formAction] = useActionState(suggestFields, initialState);
  const { toast } = useToast();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const form = useForm({
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    if (state?.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: state.error,
      });
    }
     if (state?.message) {
      toast({
        title: 'Info',
        description: state.message,
      });
    }
  }, [state, toast]);
  
  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUseSample = () => {
    if(packingSlipImage?.imageUrl) {
        setImagePreview(packingSlipImage.imageUrl);
    }
  }

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    console.log(values);
    toast({
      title: "Data Submitted",
      description: "Warehouse data has been successfully updated.",
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New Data Entry</CardTitle>
        <CardDescription>Upload an image or use our sample to see AI in action.</CardDescription>
      </CardHeader>
      {!state.suggestedFields ? (
        <form action={formAction}>
           <input
            type="file"
            name="imageFile"
            accept="image/*"
            capture="environment"
            ref={fileInputRef}
            onChange={handleImageChange}
            className="hidden"
          />
          {imagePreview && <input type="hidden" name="image" value={imagePreview} />}
          <CardContent className="space-y-4">
            <div className="relative aspect-[4/3] w-full bg-secondary rounded-lg border-2 border-dashed flex items-center justify-center overflow-hidden">
                {imagePreview ? (
                    <Image src={imagePreview} alt="Packing slip preview" layout="fill" objectFit="contain" data-ai-hint={packingSlipImage?.imageHint} />
                ) : (
                    <div className="text-center text-muted-foreground p-4">
                        <Camera className="mx-auto h-12 w-12 mb-2" />
                        <p>Image preview will appear here</p>
                    </div>
                )}
            </div>
             <div className="flex gap-2">
                <Button variant="outline" type="button" className="w-full" onClick={() => fileInputRef.current?.click()}>
                    <FileUp className="mr-2" />
                    Upload Image
                </Button>
                 <Button variant="secondary" type="button" className="w-full" onClick={handleUseSample}>
                    Use Sample
                </Button>
            </div>
             {state?.error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Suggestion Failed</AlertTitle>
                <AlertDescription>{state.error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
          <CardFooter>
            <SubmitButton hasImage={!!imagePreview} />
          </CardFooter>
        </form>
      ) : (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-4">
                     <Alert>
                        <Wand2 className="h-4 w-4" />
                        <AlertTitle>AI Suggestions Applied</AlertTitle>
                        <AlertDescription>
                          We've analyzed your image and pre-filled the form. 
                          {state.language !== 'en' && ` Language detected: ${state.language?.toUpperCase()}.`}
                          {state.templateUsed && ` Template applied: ${state.templateUsed}.`}
                           Please review and confirm the data.
                        </AlertDescription>
                    </Alert>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(state.suggestedFields).map(([fieldName, suggestion]) => (
                            <FormField
                                key={fieldName}
                                control={form.control}
                                name={fieldName}
                                defaultValue={suggestion.value}
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="capitalize flex items-center gap-2">
                                        {fieldName.replace(/([A-Z])/g, ' $1')}
                                        <TooltipProvider>
                                          {suggestion.translatedFrom && (
                                              <Tooltip>
                                                <TooltipTrigger><Languages className="h-4 w-4 text-blue-500" /></TooltipTrigger>
                                                <TooltipContent>Translated from {suggestion.translatedFrom.toUpperCase()}</TooltipContent>
                                              </Tooltip>
                                          )}
                                          {suggestion.usedTemplate && (
                                               <Tooltip>
                                                <TooltipTrigger><FileText className="h-4 w-4 text-purple-500" /></TooltipTrigger>
                                                <TooltipContent>Extracted using "{suggestion.usedTemplate}" template</TooltipContent>
                                              </Tooltip>
                                          )}
                                        </TooltipProvider>
                                    </FormLabel>
                                    <FormControl>
                                    <Input {...field} />
                                    </FormControl>
                                    <FormDescription>
                                        AI suggested from: <code className="font-code text-xs bg-muted p-1 rounded-sm">"{suggestion.sourceText}"</code>
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                        ))}
                    </div>
                </CardContent>
                <CardFooter className="flex justify-end gap-2">
                    <Button variant="ghost" type="button" onClick={() => window.location.reload()}>Start Over</Button>
                    <Button type="submit">
                        Submit Data <ArrowRight className="ml-2" />
                    </Button>
                </CardFooter>
            </form>
        </Form>
      )}
    </Card>
  );
}
