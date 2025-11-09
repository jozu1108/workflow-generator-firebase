'use client';

import { Header } from "@/components/common/Header";
import { TemplateForm } from "../TemplateForm";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function NewTemplatePage() {

    return (
        <div className="flex flex-col h-full">
            <Header
                title="Create New Template"
                description="Define a new template for AI-powered data extraction from your documents."
            >
                <div className="ml-auto">
                    <Button asChild variant="outline">
                        <Link href="/management/templates">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Templates
                        </Link>
                    </Button>
                </div>
            </Header>
            <main className="flex-1 p-4 md:p-6 overflow-y-auto">
                <Card>
                    <CardContent className="p-6">
                        <TemplateForm template={null} onSaveRedirect="/management/templates" />
                    </CardContent>
                </Card>
            </main>
        </div>
    )
}
