export interface Venue {
  id: string;
  name: string;
  organizerName: string;
  organizerAvatar: string;
  city: string;
  location: string;
  coverImage: string;
  images: string[];
  rating: number;
  reviewCount: number;
  pricePerEvent: number;
  capacity: number;
  eventTypes: string[];
  tags: string[];
  isTopPick?: boolean;
  isFeatured?: boolean;
  description: string;
}

export interface PublicEvent {
  id: string;
  title: string;
  organizerName: string;
  city: string;
  venue: string;
  coverImage: string;
  images: string[];
  date: string;
  time: string;
  rating: number;
  reviewCount: number;
  ticketTypes: { name: string; price: number; available: boolean }[];
  tags: string[];
  category: string;
  isFeatured?: boolean;
  description: string;
}

export interface Organizer {
  id: string;
  name: string;
  avatar: string;
  city: string;
  specialty: string;
  rating: number;
  reviewCount: number;
  eventsOrganized: number;
  verified: boolean;
  bio: string;
}

export interface City {
  id: string;
  name: string;
  coverImage: string;
  venueCount: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export const CATEGORIES: Category[] = [
  { id: '1', name: 'Birthday', icon: '🎂' },
  { id: '2', name: 'Wedding', icon: '💍' },
  { id: '3', name: 'Corporate', icon: '🏢' },
  { id: '4', name: 'Concerts', icon: '🎪' },
  { id: '5', name: 'Buffets', icon: '🍽' },
  { id: '6', name: 'Parties', icon: '🎉' },
  { id: '7', name: 'Shows', icon: '🎭' },
  { id: '8', name: 'Destination', icon: '✈️' },
];

export const VENUES: Venue[] = [
  {
    id: 'v1',
    name: 'The Grand Ballroom',
    organizerName: 'Royal Events',
    organizerAvatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80',
    city: 'Mumbai',
    location: 'Worli, Mumbai',
    coverImage: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80',
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800&q=80',
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&q=80',
    ],
    rating: 4.9,
    reviewCount: 312,
    pricePerEvent: 250000,
    capacity: 500,
    eventTypes: ['Wedding', 'Corporate Event', 'Conference'],
    tags: ['AC', 'Valet Parking', 'Catering'],
    isTopPick: true,
    isFeatured: true,
    description: 'A luxurious ballroom with state-of-the-art facilities, perfect for grand weddings and high-profile corporate gatherings.',
  },
  {
    id: 'v2',
    name: 'Skylight Garden',
    organizerName: 'Elite Celebrations',
    organizerAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80',
    city: 'Bangalore',
    location: 'Indiranagar, Bangalore',
    coverImage: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=80',
      'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=800&q=80',
    ],
    rating: 4.7,
    reviewCount: 185,
    pricePerEvent: 85000,
    capacity: 200,
    eventTypes: ['Birthday Party', 'Anniversary', 'Engagement'],
    tags: ['Outdoor', 'Bar', 'Live Music'],
    isTopPick: false,
    isFeatured: true,
    description: 'A beautiful open-air venue with lush greenery and soft ambient lighting, ideal for evening parties.',
  },
  {
    id: 'v3',
    name: 'Heritage Palace',
    organizerName: 'Royal Rajasthan',
    organizerAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80',
    city: 'Jaipur',
    location: 'Amer Road, Jaipur',
    coverImage: 'https://images.unsplash.com/photo-1590073844006-3a44a7f3df31?w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1590073844006-3a44a7f3df31?w=800&q=80',
      'https://images.unsplash.com/photo-1587502536575-6dfba0a6e017?w=800&q=80',
    ],
    rating: 5.0,
    reviewCount: 450,
    pricePerEvent: 500000,
    capacity: 1000,
    eventTypes: ['Destination Wedding', 'Cultural Show'],
    tags: ['Heritage', 'Royal', 'Photography'],
    isTopPick: true,
    isFeatured: true,
    description: 'Experience royalty at this authentic heritage palace, offering a majestic backdrop for your dream wedding.',
  },
  {
    id: 'v4',
    name: 'Tech Convention Center',
    organizerName: 'Pro Meetings',
    organizerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
    city: 'Hyderabad',
    location: 'HITEC City, Hyderabad',
    coverImage: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80',
      'https://images.unsplash.com/photo-1475721027185-40ea0c976077?w=800&q=80',
    ],
    rating: 4.6,
    reviewCount: 95,
    pricePerEvent: 150000,
    capacity: 800,
    eventTypes: ['Corporate Event', 'Conference', 'Meeting'],
    tags: ['Modern', 'Wifi', 'Stage'],
    isTopPick: false,
    isFeatured: false,
    description: 'Specialized convention center with high-speed internet and professional AV equipment for technical conferences.',
  },
  {
    id: 'v5',
    name: 'Beachside Cabana',
    organizerName: 'Goa Vibes',
    organizerAvatar: 'https://images.unsplash.com/photo-1554151228-14d9def656e4?w=400&q=80',
    city: 'Goa',
    location: 'Calangute Beach, Goa',
    coverImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
      'https://images.unsplash.com/photo-1520483601560-389dff434fdf?w=800&q=80',
    ],
    rating: 4.8,
    reviewCount: 220,
    pricePerEvent: 120000,
    capacity: 150,
    eventTypes: ['Parties', 'Bachelor Party', 'DJ Night'],
    tags: ['Beachfront', 'Bar', 'Pet Friendly'],
    isTopPick: true,
    isFeatured: true,
    description: 'Celebrate by the waves with sand in your toes at Goa\'s most vibrant beachfront venue.',
  },
];

export const PUBLIC_EVENTS: PublicEvent[] = [
  {
    id: 'e1',
    title: 'Arijit Singh Live in Concert',
    organizerName: 'Times Music',
    city: 'Mumbai',
    venue: 'Jio Gardens',
    coverImage: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80'],
    date: '15 May, 2026',
    time: '06:00 PM',
    rating: 4.9,
    reviewCount: 1240,
    ticketTypes: [
      { name: 'General', price: 1499, available: true },
      { name: 'VIP', price: 4999, available: true },
    ],
    tags: ['Music', 'Concert', 'Live'],
    category: 'Concerts',
    isFeatured: true,
    description: 'Join the soulful Arijit Singh for a night of mesmerizing melodies and unforgettable hits.',
  },
  {
    id: 'e2',
    title: 'Gourmet Food Festival',
    organizerName: 'Foodie India',
    city: 'Delhi',
    venue: 'Jawaharlal Nehru Stadium',
    coverImage: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80'],
    date: '20-22 June, 2026',
    time: '11:00 AM onwards',
    rating: 4.5,
    reviewCount: 850,
    ticketTypes: [
      { name: 'Day Pass', price: 499, available: true },
      { name: 'Season Pass', price: 999, available: true },
    ],
    tags: ['Food', 'Festival', 'Family'],
    category: 'Buffets',
    isFeatured: true,
    description: 'Explore cuisines from across India and witness live cooking sessions with top chefs.',
  },
];

export const ORGANIZERS: Organizer[] = [
  {
    id: 'o1',
    name: 'Royal Events',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80',
    city: 'Mumbai',
    specialty: 'Weddings',
    rating: 4.9,
    reviewCount: 1200,
    eventsOrganized: 450,
    verified: true,
    bio: 'Premium event management specializing in high-end destination weddings and corporate galas.',
  },
  {
    id: 'o2',
    name: 'Party Makers',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
    city: 'Bangalore',
    specialty: 'Private Parties',
    rating: 4.7,
    reviewCount: 650,
    eventsOrganized: 280,
    verified: true,
    bio: 'The experts in theme parties, anniversaries, and personal celebrations.',
  },
];

export const CITIES: City[] = [
  { id: 'c1', name: 'Mumbai', coverImage: 'https://images.unsplash.com/photo-1570160897040-d82255d644b2?w=800&q=80', venueCount: 120 },
  { id: 'c2', name: 'Delhi', coverImage: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800&q=80', venueCount: 95 },
  { id: 'c3', name: 'Bangalore', coverImage: 'https://images.unsplash.com/photo-1596760411110-381-12c8827f3113?w=800&q=80', venueCount: 88 },
  { id: 'c4', name: 'Jaipur', coverImage: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800&q=80', venueCount: 54 },
];

export const MY_BOOKINGS = [
  { id: 'b1', venueId: 'v1', date: '25 Oct, 2026', status: 'Confirmed', eventType: 'Wedding' },
  { id: 'b2', venueId: 'v2', date: '12 Nov, 2026', status: 'Pending', eventType: 'Birthday' },
  { id: 'b3', venueId: 'v4', date: '05 Sep, 2025', status: 'Cancelled', eventType: 'Corporate' },
];

export const MY_TICKETS = [
  { id: 't1', eventId: 'e1', type: 'VIP', seat: 'Section A, Row 4', qrCode: 'ARIJIT-VIP-992' },
  { id: 't2', eventId: 'e2', type: 'Day Pass', seat: 'General Admission', qrCode: 'FOODFEST-DP-441' },
];
