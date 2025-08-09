'use client';

import { BookOpen, Ear, Mic, BotMessageSquare, Puzzle, BookCheck, Wand2 } from 'lucide-react';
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
      <div className="flex min-h-screen">
        <Sidebar>
          <SidebarHeader>
            <div className="p-2 flex items-center gap-2">
                <Wand2 className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-semibold">Comprehend AI</h1>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={pathname === item.href}>
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
            <main className="p-4 md:p-8">
                <div className="md:hidden flex justify-end mb-4">
                    <SidebarTrigger />
                </div>
                {children}
            </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
