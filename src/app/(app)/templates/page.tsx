
import { Header } from "@/components/common/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function TemplatesPage() {
  return (
    <div className="flex flex-col h-full">
      <Header
        title="Workflow Templates"
        description="Manage and create new workflow templates for your organization."
      />
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Templates</CardTitle>
              <CardDescription>
                This page is under construction. Soon you'll be able to manage your workflow templates here.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p>Check back later for more updates!</p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
