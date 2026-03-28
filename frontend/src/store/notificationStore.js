import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useNotificationStore = create(
  persist(
    (set, get) => ({
      notifications: [],
      addNotification: (notification) => {
        set((state) => ({
          notifications: [
            {
              id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
              createdAt: new Date().toISOString(),
              isRead: false,
              ...notification,
            },
            ...state.notifications,
          ],
        }));
      },
      markAsRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, isRead: true } : n
          ),
        }));
      },
      markAllAsRead: (userId) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            String(n.recipientId) === String(userId) ? { ...n, isRead: true } : n
          ),
        }));
      },
      getUserNotifications: (userId) => {
        return get().notifications.filter(
          (n) => String(n.recipientId) === String(userId)
        );
      },
      getUnreadCount: (userId) => {
        return get().notifications.filter(
          (n) => String(n.recipientId) === String(userId) && !n.isRead
        ).length;
      },
    }),
    {
      name: "notifications-storage",
    }
  )
);