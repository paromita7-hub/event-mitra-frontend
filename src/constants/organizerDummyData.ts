export interface OrganizerProfile {
  name: string;
  business: string;
  city: string;
  rating: number;
  reviewCount: number;
  yearsOnPlatform: number;
  isVerified: boolean;
  avatarInitials: string;
  avatarBg: string;
  specialties: string[];
}

export interface VenueListing {
  id: string;
  name: string;
  city: string;
  coverImage: string;
  images: string[];
  capacity: number;
  pricePerEvent: number;
  eventTypes: string[];
  rating: number;
  reviewCount: number;
  status: 'Active' | 'Inactive' | 'Under Review' | 'Rejected';
  rejectionReason?: string;
  totalBookings: number;
  totalRevenue: number;
  description: string;
  amenities: string[];
}

export interface TicketType {
  name: string;
  price: number;
  totalSeats: number;
  soldSeats: number;
}

export interface PublicEventListing {
  id: string;
  title: string;
  venue: string;
  coverImage: string;
  date: string;
  time: string;
  category: string;
  ticketTypes: TicketType[];
  totalRevenue: number;
  status: 'Published' | 'Draft' | 'Completed';
  description: string;
}

export interface Booking {
  id: string;
  customerName: string;
  customerAvatar: string;
  venueName: string;
  eventType: string;
  eventDate: string;
  guestCount: number;
  totalAmount: number;
  advancePaid: number;
  balanceDue: number;
  status: 'Confirmed' | 'Pending Approval' | 'Cancelled' | 'Completed';
  createdAt: string;
  specialRequests: string;
  contactNumber: string;
}

export interface Enquiry {
  id: string;
  customerName: string;
  eventType: string;
  preferredDate: string;
  guestCount: number;
  budget: string;
  message: string;
  receivedAt: string;
  status: 'New' | 'Replied' | 'Closed';
}

export interface AnalyticsData {
  month: string;
  revenue: number;
  bookings: number;
  newCustomers: number;
}

export interface Payout {
  id: string;
  period: string;
  grossRevenue: number;
  platformCommission: number;
  netPayout: number;
  status: 'Paid' | 'Processing' | 'Upcoming';
  payoutDate: string;
  bankLast4: string;
}

export interface Review {
  id: string;
  customerName: string;
  initials: string;
  rating: number;
  date: string;
  venueName: string;
  eventType: string;
  text: string;
  organizerReply: string | null;
}

export interface Notification {
  id: string;
  type: 'new_booking' | 'booking_cancelled' | 'new_enquiry' | 'payout_processed' | 'review_received' | 'listing_approved' | 'system_alert' | 'promo';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  actionRoute: string; // Adjusted to match expected router paths
}

export const ORGANIZER_PROFILE: OrganizerProfile = {
  name: 'Arjun Mehta',
  business: 'Mehta Events & Celebrations',
  city: 'Mumbai',
  rating: 4.8,
  reviewCount: 214,
  yearsOnPlatform: 6,
  isVerified: true,
  avatarInitials: 'AM',
  avatarBg: '#D4AF37', // Gold-ish bg
  specialties: ['Weddings', 'Corporate Events', 'Destination Weddings'],
};

export const MY_VENUES: VenueListing[] = [
  {
    id: 'V1',
    name: 'The Grand Mehta Banquet',
    city: 'Bandra, Mumbai',
    coverImage: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=2074&auto=format&fit=crop',
    images: [],
    capacity: 500,
    pricePerEvent: 120000,
    eventTypes: ['Weddings', 'Corporate'],
    rating: 4.9,
    reviewCount: 120,
    status: 'Active',
    totalBookings: 45,
    totalRevenue: 5400000,
    description: 'A luxurious banquet hall in the heart of Bandra, perfect for grand weddings and high-profile corporate events.',
    amenities: ['WiFi', 'Parking', 'Catering', 'AC', 'Stage', 'Projector', 'Valet'],
  },
  {
    id: 'V2',
    name: 'Skyline Terrace',
    city: 'Powai, Mumbai',
    coverImage: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?q=80&w=2070&auto=format&fit=crop',
    images: [],
    capacity: 150,
    pricePerEvent: 65000,
    eventTypes: ['Birthday', 'Anniversary', 'Meetings'],
    rating: 4.7,
    reviewCount: 56,
    status: 'Active',
    totalBookings: 32,
    totalRevenue: 2080000,
    description: 'A breezy terrace venue with a stunning view of the Powai skyline. Ideal for intimate gatherings.',
    amenities: ['WiFi', 'Parking', 'Catering', 'AC', 'Stage', 'Valet'],
  },
  {
    id: 'V3',
    name: 'Mehta Garden Villa',
    city: 'Alibaug, Maharashtra',
    coverImage: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2070&auto=format&fit=crop',
    images: [],
    capacity: 800,
    pricePerEvent: 250000,
    eventTypes: ['Destination Wedding', 'Large Celebrations'],
    rating: 4.8,
    reviewCount: 38,
    status: 'Active',
    totalBookings: 12,
    totalRevenue: 3000000,
    description: 'A sprawling garden villa in Alibaug, offering the perfect backdrop for destination weddings.',
    amenities: ['Parking', 'Catering', 'Stage', 'Valet', 'Green Room'],
  },
];

export const MY_EVENTS: PublicEventListing[] = [
  {
    id: 'E1',
    title: 'Mumbai Euphoria Music Night',
    venue: 'Skyline Terrace',
    coverImage: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=2070&auto=format&fit=crop',
    date: '15 May 2026',
    time: '08:00 PM',
    category: 'Concert',
    ticketTypes: [
      { name: 'General', price: 1499, totalSeats: 300, soldSeats: 250 },
      { name: 'VIP', price: 3999, totalSeats: 150, soldSeats: 60 },
      { name: 'Table for 6', price: 14999, totalSeats: 50, soldSeats: 10 },
    ],
    totalRevenue: 479680,
    status: 'Published',
    description: 'Dance the night away with the top DJs in Mumbai under the stars.',
  },
  {
    id: 'E2',
    title: 'Grand Buffet Gala — Summer Edition',
    venue: 'The Grand Mehta Banquet',
    coverImage: 'https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=2070&auto=format&fit=crop',
    date: '22 Jun 2026',
    time: '12:30 PM',
    category: 'Buffet',
    ticketTypes: [
      { name: 'Standard', price: 2499, totalSeats: 200, soldSeats: 150 },
      { name: 'Premium', price: 4499, totalSeats: 100, soldSeats: 30 },
    ],
    totalRevenue: 509850,
    status: 'Published',
    description: 'A culinary journey through the flavors of summer.',
  },
  {
    id: 'E3',
    title: 'Corporate Leadership Summit 2026',
    venue: 'The Grand Mehta Banquet',
    coverImage: 'https://images.unsplash.com/photo-1475721027185-39a12947c004?q=80&w=2070&auto=format&fit=crop',
    date: '10 Jul 2026',
    time: '09:00 AM',
    category: 'Conference',
    ticketTypes: [
      { name: 'Delegate Pass', price: 5999, totalSeats: 150, soldSeats: 0 },
      { name: 'VIP Delegate', price: 11999, totalSeats: 50, soldSeats: 0 },
    ],
    totalRevenue: 0,
    status: 'Draft',
    description: 'Network with industry leaders and visionary thinkers.',
  },
];

export const BOOKINGS: Booking[] = [
  {
    id: 'B1',
    customerName: 'Rahul Sharma',
    customerAvatar: 'RS',
    venueName: 'The Grand Mehta Banquet',
    eventType: 'Wedding',
    eventDate: '15 Jun 2026',
    guestCount: 450,
    totalAmount: 120000,
    advancePaid: 36000,
    balanceDue: 84000,
    status: 'Confirmed',
    createdAt: '2026-04-01',
    specialRequests: 'Needs extra floral decoration at the entry.',
    contactNumber: '+91 98765 43210',
  },
  {
    id: 'B2',
    customerName: 'Sonia Kapoor',
    customerAvatar: 'SK',
    venueName: 'Skyline Terrace',
    eventType: 'Birthday',
    eventDate: '20 May 2026',
    guestCount: 80,
    totalAmount: 65000,
    advancePaid: 20000,
    balanceDue: 45000,
    status: 'Pending Approval',
    createdAt: '2026-04-15',
    specialRequests: 'Eggless cake and blue theme decorations.',
    contactNumber: '+91 91234 56789',
  },
  {
    id: 'B3',
    customerName: 'Amit Verma',
    customerAvatar: 'AV',
    venueName: 'Mehta Garden Villa',
    eventType: 'Anniversary',
    eventDate: '12 May 2026',
    guestCount: 150,
    totalAmount: 250000,
    advancePaid: 75000,
    balanceDue: 175000,
    status: 'Confirmed',
    createdAt: '2026-03-20',
    specialRequests: 'Live pianist during dinner.',
    contactNumber: '+91 99887 76655',
  },
  {
    id: 'B4',
    customerName: 'Priya Mani',
    customerAvatar: 'PM',
    venueName: 'Skyline Terrace',
    eventType: 'Corporate Meet',
    eventDate: '05 May 2026',
    guestCount: 40,
    totalAmount: 65000,
    advancePaid: 65000,
    balanceDue: 0,
    status: 'Completed',
    createdAt: '2026-03-10',
    specialRequests: 'Projector and whiteboard required.',
    contactNumber: '+91 90000 11111',
  },
  {
    id: 'B5',
    customerName: 'Vikram Singh',
    customerAvatar: 'VS',
    venueName: 'The Grand Mehta Banquet',
    eventType: 'Engagement',
    eventDate: '25 Jun 2026',
    guestCount: 200,
    totalAmount: 120000,
    advancePaid: 0,
    balanceDue: 120000,
    status: 'Pending Approval',
    createdAt: '2026-04-20',
    specialRequests: 'Traditional seating arrangement.',
    contactNumber: '+91 94444 55555',
  },
  {
    id: 'B6',
    customerName: 'Anjali Shah',
    customerAvatar: 'AS',
    venueName: 'Mehta Garden Villa',
    eventType: 'Destination Wedding',
    eventDate: '10 Apr 2026',
    guestCount: 300,
    totalAmount: 320000,
    advancePaid: 320000,
    balanceDue: 0,
    status: 'Completed',
    createdAt: '2026-01-15',
    specialRequests: 'Beach-side themed decor.',
    contactNumber: '+91 93333 44444',
  },
  {
    id: 'B7',
    customerName: 'Karan Mehra',
    customerAvatar: 'KM',
    venueName: 'Skyline Terrace',
    eventType: 'Farewell',
    eventDate: '30 Apr 2026',
    guestCount: 100,
    totalAmount: 65000,
    advancePaid: 0,
    balanceDue: 0,
    status: 'Cancelled',
    createdAt: '2026-04-10',
    specialRequests: 'None.',
    contactNumber: '+91 97777 88888',
  },
  {
    id: 'B8',
    customerName: 'Neha Mittal',
    customerAvatar: 'NM',
    venueName: 'The Grand Mehta Banquet',
    eventType: 'Reception',
    eventDate: '15 Jul 2026',
    guestCount: 500,
    totalAmount: 150000,
    advancePaid: 50000,
    balanceDue: 100000,
    status: 'Confirmed',
    createdAt: '2026-04-24',
    specialRequests: 'Buffet style dining.',
    contactNumber: '+91 96666 77777',
  },
];

export const ENQUIRIES: Enquiry[] = [
  {
    id: 'Q1',
    customerName: 'Rohan Deshmukh',
    eventType: 'Corporate Dinner',
    preferredDate: '10 Jun 2026',
    guestCount: 120,
    budget: '₹80,000 - ₹1,00,000',
    message: 'Is the Skyline Terrace available for a corporate dinner on 10th June?',
    receivedAt: '2026-04-26T10:00:00Z',
    status: 'New',
  },
  {
    id: 'Q2',
    customerName: 'Isha Gupta',
    eventType: 'Sangeet',
    preferredDate: '24 Nov 2026',
    guestCount: 300,
    budget: '₹2,00,000 - ₹3,00,000',
    message: 'Looking for a grand space for my sangeet. Do you have any packages?',
    receivedAt: '2026-04-25T14:30:00Z',
    status: 'Replied',
  },
  {
    id: 'Q3',
    customerName: 'Sameer Khan',
    eventType: 'Brunch',
    preferredDate: '15 May 2026',
    guestCount: 50,
    budget: '₹40,000 - ₹60,000',
    message: 'Can we have a private brunch session at the Garden Villa?',
    receivedAt: '2026-04-26T08:15:00Z',
    status: 'New',
  },
  {
    id: 'Q4',
    customerName: 'Alisha Pinto',
    eventType: 'Baby Shower',
    preferredDate: '02 May 2026',
    guestCount: 30,
    budget: '₹30,000 - ₹45,000',
    message: 'Just checking availability for next Saturday.',
    receivedAt: '2026-04-26T11:45:00Z',
    status: 'New',
  },
  {
    id: 'Q5',
    customerName: 'Rajesh Jain',
    eventType: 'Exhibition',
    preferredDate: '12-14 Aug 2026',
    guestCount: 1000,
    budget: '₹5,00,000 - ₹8,00,000',
    message: 'Need space for a 3-day art exhibition.',
    receivedAt: '2026-04-20T09:00:00Z',
    status: 'Closed',
  },
];

export const ANALYTICS: AnalyticsData[] = [
  { month: 'Jan', revenue: 180000, bookings: 5, newCustomers: 12 },
  { month: 'Feb', revenue: 210000, bookings: 6, newCustomers: 15 },
  { month: 'Mar', revenue: 260000, bookings: 8, newCustomers: 22 },
  { month: 'Apr', revenue: 320000, bookings: 10, newCustomers: 28 },
  { month: 'May', revenue: 410000, bookings: 12, newCustomers: 35 },
  { month: 'Jun', revenue: 480000, bookings: 15, newCustomers: 45 },
];

export const PAYOUTS: Payout[] = [
  {
    id: 'P1',
    period: 'March 2026',
    grossRevenue: 410000,
    platformCommission: 49200,
    netPayout: 360800,
    status: 'Paid',
    payoutDate: '2026-04-03',
    bankLast4: '4521',
  },
  {
    id: 'P2',
    period: 'April 2026',
    grossRevenue: 320000,
    platformCommission: 38400,
    netPayout: 281600,
    status: 'Processing',
    payoutDate: '2026-05-03',
    bankLast4: '4521',
  },
  {
    id: 'P3',
    period: 'May 2026 (Partial)',
    grossRevenue: 120000,
    platformCommission: 14400,
    netPayout: 105600,
    status: 'Upcoming',
    payoutDate: '2026-06-03',
    bankLast4: '4521',
  },
];

export const REVIEWS: Review[] = [
  {
    id: 'R1',
    customerName: 'Meghna Roy',
    initials: 'MR',
    rating: 5,
    date: '2026-04-12',
    venueName: 'The Grand Mehta Banquet',
    eventType: 'Wedding',
    text: 'Everything was absolutely perfect! The decor, the service, and the food were beyond our expectations.',
    organizerReply: 'Thank you so much, Meghna! It was a pleasure hosting your special day.',
  },
  {
    id: 'R2',
    customerName: 'Aditya Birla',
    initials: 'AB',
    rating: 4,
    date: '2026-04-05',
    venueName: 'Skyline Terrace',
    eventType: 'Corporate Meet',
    text: 'Great venue with a nice view. The AC could have been a bit stronger given the summer heat.',
    organizerReply: 'Thanks for the feedback, Aditya. We are working on upgrading our HVAC system.',
  },
  {
    id: 'R3',
    customerName: 'Tanya Sahni',
    initials: 'TS',
    rating: 3,
    date: '2026-03-28',
    venueName: 'Mehta Garden Villa',
    eventType: 'Birthday',
    text: 'The venue is beautiful but reaching there was a bit of a hassle for our guests from Mumbai.',
    organizerReply: null,
  },
  {
    id: 'R4',
    customerName: 'Zoya Akhtar',
    initials: 'ZA',
    rating: 5,
    date: '2026-03-15',
    venueName: 'The Grand Mehta Banquet',
    eventType: 'Reception',
    text: 'Best experience ever! The staff is so well-trained.',
    organizerReply: 'Glad you liked it, Zoya!',
  },
];

export const NOTIFICATIONS: Notification[] = [
  {
    id: 'N1',
    type: 'new_booking',
    title: 'New Booking Received',
    message: 'Rahul Sharma has booked The Grand Mehta Banquet for 15 Jun 2026.',
    timestamp: '2026-04-26T12:00:00Z',
    isRead: false,
    actionRoute: '/organizer/bookings',
  },
  {
    id: 'N2',
    type: 'new_enquiry',
    title: 'New Enquiry',
    message: 'Rohan Deshmukh sent an enquiry for Skyline Terrace.',
    timestamp: '2026-04-26T10:00:00Z',
    isRead: false,
    actionRoute: '/organizer/enquiries',
  },
  {
    id: 'N3',
    type: 'payout_processed',
    title: 'Payout Processed',
    message: 'Your payout of ₹3,60,800 for March 2026 has been deposited.',
    timestamp: '2026-04-03T09:00:00Z',
    isRead: true,
    actionRoute: '/organizer/payouts',
  },
];
