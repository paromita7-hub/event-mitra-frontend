export type CategoryOption = {
  id: string;
  name: string;
  icon: string;
};

export const CATEGORIES: CategoryOption[] = [
  { id: 'birthday', name: 'Birthday', icon: '🎂' },
  { id: 'wedding', name: 'Wedding', icon: '💍' },
  { id: 'corporate', name: 'Corporate', icon: '🏢' },
  { id: 'concert', name: 'Concert', icon: '🎪' },
  { id: 'buffet', name: 'Buffet', icon: '🍽' },
  { id: 'party', name: 'Party', icon: '🎉' },
  { id: 'show', name: 'Show', icon: '🎭' },
  { id: 'destination', name: 'Destination', icon: '✈️' },
];
