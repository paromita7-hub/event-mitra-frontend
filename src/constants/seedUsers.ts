export const SEED_USERS = [
  {
    id: 'usr_001',
    role: 'customer',
    firstName: 'Paromita',
    lastName: 'Porel',
    email: 'paromitaporel41@gmail.com',
    password: 'paromita123',
    phone: '+91 98765 43210',
    city: 'Kolkata',
    avatar: 'PP',
  },
  {
    id: 'org_001',
    role: 'organizer',
    firstName: 'Arjun',
    lastName: 'Mehta',
    email: 'arjun@mehtaevents.com',
    password: 'arjun123',
    phone: '+91 99887 76655',
    businessName: 'Mehta Events & Celebrations',
    city: 'Mumbai',
    avatar: 'AM',
  },
];

export type SeedUser = typeof SEED_USERS[0];
