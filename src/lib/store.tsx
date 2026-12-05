import React, { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import { INITIAL_STAYS, IMG_KAREN } from "@/src/data/stays";
import { BookingRecord, Stay, UserProfile } from "@/src/types/stay";

export interface CheckoutDraft {
  stayId: string;
  roomTypeId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}

interface MakaoStoreContextValue {
  stays: Stay[];
  savedIds: string[];
  toggleSaved: (stayId: string, stayName?: string) => void;
  isSaved: (stayId: string) => boolean;
  bookings: BookingRecord[];
  addBooking: (booking: BookingRecord) => void;
  addHostStay: (stay: Stay) => void;
  checkoutDraft: CheckoutDraft | null;
  setCheckoutDraft: (draft: CheckoutDraft | null) => void;
  user: UserProfile | null;
  signIn: (profile: UserProfile) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  signOut: () => void;
}

const DEFAULT_BOOKINGS: BookingRecord[] = [
  {
    id: "bk-sample-1",
    reference: "MK-2611-8421",
    stayId: "stay-01",
    staySlug: "karen-garden-cottage",
    stayName: "Karen Garden Cottage",
    stayLocation: "Karen, Nairobi",
    stayImage: IMG_KAREN,
    roomTypeName: "Entire Two-Bedroom Cottage",
    checkIn: "2026-12-18",
    checkOut: "2026-12-21",
    nights: 3,
    guests: 2,
    nightlyRate: 12500,
    cleaningFee: 1500,
    serviceFee: 3375,
    totalAmount: 42375,
    paymentMethod: "mpesa",
    mpesaPhone: "+254 712 345 678",
    guestName: "Wanjiku Mwangi",
    guestEmail: "wanjiku.m@example.ke",
    guestPhone: "+254 712 345 678",
    status: "Confirmed",
    createdAt: "2026-11-28T09:15:00Z",
  },
];

const STORAGE_KEYS = {
  saved: "makao_saved_stays_v1",
  bookings: "makao_bookings_v1",
  customStays: "makao_custom_stays_v1",
  user: "makao_user_v1",
  draft: "makao_checkout_draft_v1",
};

const MakaoStoreContext = createContext<MakaoStoreContextValue | null>(null);

export function MakaoStoreProvider({ children }: { children: React.ReactNode }) {
  const [customStays, setCustomStays] = useState<Stay[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.customStays);
      return raw ? (JSON.parse(raw) as Stay[]) : [];
    } catch {
      return [];
    }
  });

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.saved);
      return raw ? (JSON.parse(raw) as string[]) : ["stay-02", "stay-04"];
    } catch {
      return ["stay-02", "stay-04"];
    }
  });

  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.bookings);
      return raw ? (JSON.parse(raw) as BookingRecord[]) : DEFAULT_BOOKINGS;
    } catch {
      return DEFAULT_BOOKINGS;
    }
  });

  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.user);
      return raw ? (JSON.parse(raw) as UserProfile) : null;
    } catch {
      return null;
    }
  });

  const [checkoutDraft, setCheckoutDraft] = useState<CheckoutDraft | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.draft);
      return raw ? (JSON.parse(raw) as CheckoutDraft) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
    } catch {
      // ignore
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.customStays, JSON.stringify(customStays));
    } catch {
      // ignore
    }
  }, [customStays]);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEYS.user);
      }
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    try {
      if (checkoutDraft) {
        localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(checkoutDraft));
      } else {
        localStorage.removeItem(STORAGE_KEYS.draft);
      }
    } catch {
      // ignore
    }
  }, [checkoutDraft]);

  const stays = [...customStays, ...INITIAL_STAYS];

  const toggleSaved = (stayId: string, stayName?: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(stayId);
      const next = exists ? prev.filter((id) => id !== stayId) : [stayId, ...prev];
      toast.success(
        exists
          ? `Removed ${stayName ?? "stay"} from saved stays`
          : `Saved ${stayName ?? "stay"} to your wishlist`
      );
      return next;
    });
  };

  const isSaved = (stayId: string) => savedIds.includes(stayId);

  const addBooking = (booking: BookingRecord) => {
    setBookings((prev) => [booking, ...prev]);
  };

  const addHostStay = (stay: Stay) => {
    setCustomStays((prev) => [stay, ...prev]);
  };

  const signIn = (profile: UserProfile) => {
    setUser(profile);
    toast.success(`Karibu, ${profile.name.split(" ")[0]}!`);
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : null));
    toast.success("Profile details updated");
  };

  const signOut = () => {
    setUser(null);
    toast.success("Signed out");
  };

  return (
    <MakaoStoreContext.Provider
      value={{
        stays,
        savedIds,
        toggleSaved,
        isSaved,
        bookings,
        addBooking,
        addHostStay,
        checkoutDraft,
        setCheckoutDraft,
        user,
        signIn,
        updateProfile,
        signOut,
      }}
    >
      {children}
    </MakaoStoreContext.Provider>
  );
}

export function useMakaoStore() {
  const ctx = useContext(MakaoStoreContext);
  if (!ctx) throw new Error("useMakaoStore must be used inside MakaoStoreProvider");
  return ctx;
}
