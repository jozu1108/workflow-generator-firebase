'use client';

import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Camera, FolderCog, PencilRuler } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {

  const features = [
    {
      title: 'AI Data Capture',
      description: 'Use your camera to automatically extract and map data from packing slips.',
      href: "/capture",
      icon: <Camera className="size-6 text-primary" />,
      buttonText: 'Go to Capture',
    },
    {
      title: 'Workflows',
      description: 'Create, manage, and execute custom warehouse workflows.',
      href: "/workflows",
      icon: <FolderCog className="size-6 text-primary" />,
      buttonText: 'Go to Workflows',
    },
     {
      title: 'Management',
      description: 'Configure organizations, users, devices, and other core entities.',
      href: "/management/organizations",
      icon: <PencilRuler className="size-6 text-primary" />,
      buttonText: 'Go to Management',
    },
  ];

  return (
    <div className="flex flex-col h-full">
      <Header 
        title='Dashboard'
        description="Welcome to LogiFlow. Here's a quick overview of your workspace."
      >
      </Header>
      <main className="flex-1 p-4 md:p-6 bg-secondary/50">
        <div className="max-w-7xl mx-auto">
          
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
                        {feature.buttonText} <ArrowRight className="ml-2" />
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
