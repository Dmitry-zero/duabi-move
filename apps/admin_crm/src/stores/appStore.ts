import { create } from 'zustand';

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

interface AppState {
  sidebarCollapsed: boolean;
  notifications: Notification[];
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarCollapsed: false,
  notifications: [
    {
      id: 'n1',
      title: 'New Order',
      message: 'Order ORD-2024-020 needs driver assignment',
      time: '5 min ago',
      read: false,
    },
    {
      id: 'n2',
      title: 'Driver Alert',
      message: 'Mohammed Al-Farsi document expiring in 3 days',
      time: '1 hour ago',
      read: false,
    },
    {
      id: 'n3',
      title: 'Support Ticket',
      message: 'High priority ticket from Sarah Mitchell',
      time: '2 hours ago',
      read: true,
    },
  ],

  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed: boolean) => set({ sidebarCollapsed: collapsed }),
  markNotificationRead: (id: string) =>
    set((state) => ({
      notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    })),
  clearNotifications: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),
}));
