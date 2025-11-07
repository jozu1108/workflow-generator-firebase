import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LocationSelector } from "@/components/widgets/LocationSelector";
import { Barcode, ChevronLeft, ChevronRight } from "lucide-react";

const steps = [
    {
        title: "Scan Purchase Order",
        description: "Scan the barcode on the purchase order paperwork to begin.",
        widget: "barcode"
    },
    {
        title: "Select Unloading Door",
        description: "Choose the door where the shipment is being unloaded.",
        widget: "location"
    },
    {
        title: "Record Temperature",
        description: "For refrigerated items, record the temperature.",
        widget: "number"
    },
    {
        title: "Add Notes",
        description: "Add any notes about the shipment condition or discrepancies.",
        widget: "notes"
    }
]

export default function ExecutePage() {
  return (
    <div className="flex flex-col h-full bg-secondary/50">
      <Header
        title="Execute: Inbound Receiving"
        description="Follow the steps to complete the workflow."
      />
      <main className="flex-1 p-4 md:p-6 flex items-center justify-center">
        <div className="w-full max-w-md">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>{steps[0].title}</CardTitle>
                        <span className="text-sm font-medium text-muted-foreground">Step 1 of {steps.length}</span>
                    </div>
                    <CardDescription>{steps[0].description}</CardDescription>
                </CardHeader>
                <CardContent>
                    {/* This would dynamically render the correct widget based on the step */}
                    <Button variant="outline" className="w-full h-24 text-lg">
                        <Barcode className="mr-4 size-8" />
                        Scan Barcode
                    </Button>
                </CardContent>
                <CardFooter className="flex justify-between">
                    <Button variant="outline" disabled>
                        <ChevronLeft className="mr-2" />
                        Previous
                    </Button>
                    <Button>
                        Next
                        <ChevronRight className="ml-2" />
                    </Button>
                </CardFooter>
            </Card>

            {/* Example of other widgets for illustration, would be rendered in the card above */}
            <div className="hidden space-y-4 mt-8">
                 <div className="space-y-2">
                    <Label>Location</Label>
                    <LocationSelector />
                </div>
                 <div className="space-y-2">
                    <Label>Temperature (°C)</Label>
                    <Input type="number" placeholder="e.g., 4" />
                </div>
                <div className="space-y-2">
                    <Label>Notes</Label>
                    <Textarea placeholder="e.g., Box was damaged..." />
                </div>
            </div>
        </div>
      </main>
    </div>
  );
}
