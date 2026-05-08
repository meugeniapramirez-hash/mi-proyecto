import { createClient } from "@/lib/supabase/server";
import { ThemeToggle } from "@/components/theme-toggle";

interface HeaderProps {
  title: string;
}

export async function Header({ title }: HeaderProps) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b bg-background/95 px-6 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <h1 className="text-lg font-semibold">{title}</h1>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        {user?.user_metadata?.avatar_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.user_metadata.avatar_url}
            alt={user.user_metadata.full_name ?? "User"}
            className="h-8 w-8 rounded-full object-cover"
          />
        )}
      </div>
    </header>
  );
}
