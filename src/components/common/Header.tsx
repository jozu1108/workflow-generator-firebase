import { SidebarTrigger } from "@/components/ui/sidebar";

type HeaderProps = {
  title: string;
  description?: string;
  children?: React.ReactNode;
};

export function Header({ title, description, children }: HeaderProps) {
  return (
    <header className="flex items-center gap-4 p-4 md:p-6 border-b">
      <div className="md:hidden">
        <SidebarTrigger />
      </div>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </header>
  );
}
