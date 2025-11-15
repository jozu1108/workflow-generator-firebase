
'use client';

import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Camera, FolderCog, PencilRuler } from "lucide-react";
import Link from "next/link";
import { useI18n } from '@/i18n/client';

export default function DashboardPage() {
  const t = useI18n();

  const features = [
    {
      title: t('dashboard.features.ai_data_capture.title'),
      description: t('dashboard.features.ai_data_capture.description'),
      href: "/capture",
      icon: <Camera className="size-6 text-primary" />,
      buttonText: t('dashboard.features.ai_data_capture.button'),
    },
    {
      title: t('dashboard.features.workflows.title'),
      description: t('dashboard.features.workflows.description'),
      href: "/workflows",
      icon: <FolderCog className="size-6 text-primary" />,
      buttonText: t('dashboard.features.workflows.button'),
    },
    {
      title: t('dashboard.features.workflow_designer.title'),
      description: t('dashboard.features.workflow_designer.description'),
      href: "/workflows/designer",
      icon: <PencilRuler className="size-6 text-primary" />,
      buttonText: t('dashboard.features.workflow_designer.button'),
    },
  ];

  return (
    <div className="flex flex-col h-full">
      <Header 
        title={t('dashboard.title')}
        description={t('dashboard.description')}
      >
      </Header>
      <main className="flex-1 p-4 md:p-6 bg-secondary/50">
        <div className="max-w-7xl mx-auto">
          
          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">{t('dashboard.features.heading')}</h2>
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
