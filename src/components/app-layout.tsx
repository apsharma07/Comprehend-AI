'use client';

import { BookOpen, Ear, Mic, BotMessageSquare, Puzzle, BookCheck } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { ThemeToggle } from './ui/theme-toggle';

const menuItems = [
  { href: '/', label: 'Reading', icon: BookOpen },
  { href: '/listening', label: 'Listening', icon: Ear },
  { href: '/speaking', label: 'Speaking', icon: Mic },
  { href: '/story-completion', label: 'Story Completion', icon: BotMessageSquare },
  { href: '/verbal-mcq', label: 'Verbal MCQs', icon: Puzzle },
  { href: '/comprehension', label: 'Comprehension', icon: BookCheck },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-background">
        <Sidebar>
          <SidebarHeader>
            <div className="flex items-center gap-3 p-2">
                <BookCheck className="w-8 h-8 text-sidebar-primary" />
                <h1 className="text-xl font-semibold font-headline text-sidebar-foreground">Comprehend AI</h1>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={pathname === item.href} tooltip={{children: item.label, side: 'right'}}>
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
            <ThemeToggle />
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
            <main className="p-4 md:p-8 w-full">
                <div className="md:hidden flex justify-between items-center mb-6">
                    <div className="flex items-center gap-2">
                        <BookCheck className="w-6 h-6 text-primary" />
                        <h1 className="text-lg font-semibold font-headline">Comprehend AI</h1>
                    </div>
                    <SidebarTrigger />
                </div>
                {children}
            </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
