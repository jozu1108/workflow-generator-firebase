'use client';

import { processDeliveryOrder, type DeliveryOrderState } from '@/app/(app)/delivery-order/actions';
import { useActionState, useEffect, useRef, useState, useId } from 'react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Camera, FileUp, Loader2, AlertCircle, Wand2, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { useFormStatus } from 'react-dom';
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const deliveryOrderImage = PlaceHolderImages.find(img => img.id === 'packing-slip');

const initialState: DeliveryOrderState = {};

function SubmitButton({ hasImage, isPending }: { hasImage: boolean, isPending: boolean }) {
  return (
    <Button type="button" disabled={!hasImage || isPending} className="w-full">
      {isPending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Analyzing Document...
        </>
      ) : (
        <>
          <Wand2 className="mr-2" />
          Extract Data with AI
        </>
      )}
    </Button>
  );
}

const formSchema = z.object({}); // Dynamic schema

export function DeliveryOrderCaptureWidget({ value, onChange, label }: { value: any, onChange: (v: any) => void, label?: string }) {
  const [state, formAction] = useActionState(processDeliveryOrder, initialState);
  const { toast } = useToast();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formId = useId();
  const [isPending, setIsPending] = useState(false);
  
  const form = useForm({
    resolver: zodResolver(formSchema),
  });
  
  useEffect(() => {
    if (state) {
        setIsPending(false);
        if (state.fields) {
            onChange(state.fields);
        }
        if (state.error) {
          toast({
            variant: 'destructive',
            title: 'Error',
            description: state.error,
          });
        }
         if (state.message) {
          toast({
            title: 'Info',
            description: state.message,
          });
        }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);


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
    if(deliveryOrderImage?.imageUrl) {
        setImagePreview(deliveryOrderImage.imageUrl);
    }
  }

  const handleExtract = () => {
    if (!imagePreview) return;
    setIsPending(true);
    const formData = new FormData();
    formData.append('image', imagePreview);
    formAction(formData);
  }

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    console.log(values);
    onChange(values);
    toast({
      title: "Shipment Entry Created",
      description: "The new shipment has been added to the system.",
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{label || 'New Shipment Entry'}</CardTitle>
        <CardDescription>Upload a delivery order to automatically populate shipment details.</CardDescription>
      </CardHeader>
      {!state.fields ? (
        <div>
           <input
            id={`${formId}-file`}
            type="file"
            name="imageFile"
            accept="image/*"
            capture="environment"
            ref={fileInputRef}
            onChange={handleImageChange}
            className="hidden"
          />
          <CardContent className="space-y-4">
            <div className="relative aspect-[4/3] w-full bg-secondary rounded-lg border-2 border-dashed flex items-center justify-center overflow-hidden">
                {imagePreview ? (
                    <Image src={imagePreview} alt="Delivery order preview" layout="fill" objectFit="contain" data-ai-hint={deliveryOrderImage?.imageHint} />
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
                <AlertTitle>Extraction Failed</AlertTitle>
                <AlertDescription>{state.error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
          <CardFooter>
             <Button onClick={handleExtract} disabled={!imagePreview || isPending} className="w-full">
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing Document...
                </>
              ) : (
                <>
                  <Wand2 className="mr-2" />
                  Extract Data with AI
                </>
              )}
            </Button>
          </CardFooter>
        </div>
      ) : (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-4">
                     <Alert>
                        <Wand2 className="h-4 w-4" />
                        <AlertTitle>AI Suggestions Applied</AlertTitle>
                        <AlertDescription>
                            We've analyzed your document and pre-filled the form. Please review and confirm the data.
                        </AlertDescription>
                    </Alert>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(state.fields).map(([key, value]) => {
                             const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                             const isTextArea = key.toLowerCase().includes('address') || key.toLowerCase().includes('description');
                             return (
                                <FormField
                                    key={key}
                                    control={form.control}
                                    name={key}
                                    defaultValue={value as string}
                                    render={({ field }) => (
                                    <FormItem className={isTextArea ? 'md:col-span-2' : ''}>
                                        <FormLabel>{label}</FormLabel>
                                        <FormControl>
                                            {isTextArea ? (
                                                <Textarea {...field} rows={3} />
                                            ) : (
                                                <Input {...field} />
                                            )}
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                    )}
                                />
                            )
                        })}
                    </div>
                </CardContent>
                <CardFooter className="flex justify-end gap-2">
                    <Button variant="ghost" type="button" onClick={() => window.location.reload()}>Start Over</Button>
                    <Button type="submit">
                        Create Shipment Entry <ArrowRight className="ml-2" />
                    </Button>
                </CardFooter>
            </form>
        </Form>
      )}
    </Card>
  );
}
