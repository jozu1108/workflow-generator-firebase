
'use client';

import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Camera, FolderCog, PencilRuler, PlayCircle, Database, RotateCw } from "lucide-react";
import Link from "next/link";
import { useFirestore } from "@/firebase";
import { seedDatabase } from "@/lib/seed-db";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { ThemeToggle } from "@/components/common/ThemeToggle";

const features = [
  {
    title: "AI Data Capture",
    description: "Use your camera to automatically extract and map data from packing slips.",
    href: "/capture",
    icon: <Camera className="size-6 text-primary" />,
  },
  {
    title: "Workflows",
    description: "Create, manage, and execute custom warehouse workflows.",
    href: "/workflows",
    icon: <FolderCog className="size-6 text-primary" />,
  },
  {
    title: "Workflow Designer",
    description: "Create custom warehouse workflows with a drag-and-drop interface.",
    href: "/workflows/designer",
    icon: <PencilRuler className="size-6 text-primary" />,
  },
];


export default function DashboardPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedingDone, setSeedingDone] = useState(false);

  useEffect(() => {
    const seedingStatus = localStorage.getItem('db_seeded');
    if (seedingStatus === 'true') {
      setSeedingDone(true);
    }
  }, []);

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    try {
      if(!firestore) {
        toast({
          variant: "destructive",
          title: "Seeding Failed",
          description: "Firestore is not available. Please try again later.",
        });
        setIsSeeding(false);
        return;
      }
      await seedDatabase(firestore);
      toast({
        title: "Database Seeded",
        description: "Your database has been populated with sample data.",
      });
      localStorage.setItem('db_seeded', 'true');
      setSeedingDone(true);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Seeding Failed",
        description: error.message || "An unexpected error occurred.",
      });
    } finally {
      setIsSeeding(false);
    }
  };


  return (
    <div className="flex flex-col h-full">
      <Header 
        title="Dashboard" 
        description="Welcome to LogiFlow. Here's a quick overview of your workspace."
      >
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </Header>
      <main className="flex-1 p-4 md:p-6 bg-secondary/50">
        <div className="max-w-7xl mx-auto">
          
           <section className="mb-8">
              <Card>
                <CardHeader>
                  <CardTitle>Get Started with Sample Data</CardTitle>
                  <CardDescription>
                    {seedingDone 
                      ? "You can re-seed your database at any time to repopulate it with the latest sample data. This will overwrite existing sample data."
                      : "Your database is currently empty. Click the button below to populate it with sample data for organizations, warehouses, devices, and more. This will allow you to test all the application's features."
                    }
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleSeedDatabase} disabled={isSeeding}>
                    {seedingDone ? <RotateCw className="mr-2" /> : <Database className="mr-2" />}
                    {isSeeding ? "Seeding..." : (seedingDone ? "Re-seed Database" : "Seed Database")}
                  </Button>
                </CardContent>
              </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Features</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <Card key={feature.title} className="flex flex-col">
                  <CardHeader className="flex flex-row items-center gap-4">
                    <div className="bg-primary/10 p-3 rounded-lg">
                      {feature.icon}
                    </div>
                    <div>
                      <CardTitle>{feature.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <CardDescription>{feature.description}</CardDescription>
                  </CardContent>
                  <div className="p-6 pt-0">
                    <Button asChild className="w-full">
                      <Link href={feature.href}>
                        Go to {feature.title.split(" ")[0]} <ArrowRight className="ml-2" />
                      </Link>
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
