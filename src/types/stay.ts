export type StayCategory =
  | "Beachfront"
  | "Safari & Wildlife"
  | "Mountain & Highlands"
  | "Lakeside"
  | "City Stays"
  | "Farm Stays"
  | "Budget"
  | "Luxury";

export type PropertyType =
  | "Cottage"
  | "Villa"
  | "Lodge"
  | "Farmhouse"
  | "Swahili House"
  | "BnB"
  | "Tented Camp"
  | "Guesthouse"
  | "Apartment"
  | "Homestay"
  | "Cabin";

export type AmenityKey =
  | "wifi"
  | "breakfast"
  | "parking"
  | "pool"
  | "backup_power"
  | "hot_shower"
  | "security"
  | "kitchen"
  | "airport_pickup";

export interface StayImage {
  url: string;
  alt: string;
  caption: string;
}

export interface RoomTypeOption {
  id: string;
  name: string;
  beds: string;
  maxGuests: number;
  priceDelta: number;
}

export interface StayReview {
  id: string;
  author: string;
  origin: string;
  date: string;
  rating: number;
  comment: string;
}

export interface Stay {
  id: string;
  slug: string;
  name: string;
  town: string;
  county: string;
  type: PropertyType;
  categories: StayCategory[];
  pricePerNight: number;
  cleaningFee: number;
  rating: number;
  reviewCount: number;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  amenities: AmenityKey[];
  instantBook: boolean;
  freeCancellation: boolean;
  distanceFromCenterKm: number;
  coordinates: { lat: number; lng: number };
  host: {
    name: string;
    since: string;
    verified: boolean;
    responseRate: string;
    bio: string;
    languages: string[];
  };
  images: StayImage[];
  summary: string;
  description: string;
  houseRules: string[];
  checkInTime: string;
  checkOutTime: string;
  roomTypes: RoomTypeOption[];
  nearbyAttractions: { name: string; distance: string }[];
  reviews: StayReview[];
}

export interface DestinationItem {
  name: string;
  county: string;
  stayCount: number;
  startingPrice: number;
  regionLabel: string;
  image: string;
}

export interface BookingRecord {
  id: string;
  reference: string;
  stayId: string;
  staySlug: string;
  stayName: string;
  stayLocation: string;
  stayImage: string;
  roomTypeName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  nightlyRate: number;
  cleaningFee: number;
  serviceFee: number;
  totalAmount: number;
  paymentMethod: "mpesa" | "card" | "property";
  mpesaPhone?: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests?: string;
  status: "Confirmed" | "Pay at property" | "Completed";
  createdAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  homeCounty: string;
  verifiedPhone: boolean;
}
