export const categories = {
  chicken: 'Chickenjoy',
  spaghetti: 'Spaghetti',
  burgers: 'Burgers',
  rice: 'Rice meals',
  dessert: 'Dessert',
};

export const occasions = {
  solo: 'Solo',
  barkada: 'Barkada',
  family: 'Family',
};

export const meals = [
  { id: 'chicken-rice', name: 'Chickenjoy with Rice', price: 110, categories: ['chicken', 'rice'], occasions: ['solo'], servings: [1, 1], image: 'chicken-rice', description: 'Crispy fried chicken, steamed rice and gravy.' },
  { id: 'chicken-spaghetti', name: 'Chickenjoy with Jolly Spaghetti', price: 160, categories: ['chicken', 'spaghetti'], occasions: ['solo'], servings: [1, 1], image: 'chicken-spaghetti', description: 'Crispy Chickenjoy with sweet-style Filipino spaghetti.' },
  { id: 'jolly-spaghetti', name: 'Jolly Spaghetti', price: 78, categories: ['spaghetti'], occasions: ['solo'], servings: [1, 1], image: 'jolly-spaghetti', description: 'Sweet tomato sauce, hotdog slices and grated cheese.' },
  { id: 'yumburger', name: 'Yumburger', price: 55, categories: ['burgers'], occasions: ['solo'], servings: [1, 1], image: 'yumburger', description: 'A beef patty and savory dressing in a soft bun.' },
  { id: 'burger-steak', name: 'Burger Steak with Rice', price: 92, categories: ['rice'], occasions: ['solo'], servings: [1, 1], image: 'burger-steak', description: 'Burger steak with mushroom gravy and steamed rice.' },
  { id: 'chicken-bucket', name: '6-pc. Chickenjoy Bucket', price: 540, categories: ['chicken'], occasions: ['barkada', 'family'], servings: [3, 5], image: 'chicken-bucket', description: 'Six pieces of fried chicken to share.' },
  { id: 'spaghetti-pan', name: 'Jolly Spaghetti Family Pan', price: 320, categories: ['spaghetti'], occasions: ['barkada', 'family'], servings: [3, 4], image: 'spaghetti-pan', description: 'A sharing pan of classic sweet-style spaghetti.' },
  { id: 'mango-pie', name: 'Peach Mango Pie', price: 52, categories: ['dessert'], occasions: ['solo'], servings: [1, 1], image: 'mango-pie', description: 'A flaky hand pie filled with peach and mango.' },
];

// Area origins and branch coordinates are approximate points for the demo.
export const areas = {
  makati: { name: 'Makati · Ayala Center', coordinates: [14.5518, 121.0256] },
  taguig: { name: 'Taguig · Bonifacio Global City', coordinates: [14.5506, 121.0498] },
  quezon: { name: 'Quezon City · Cubao', coordinates: [14.6206, 121.0542] },
  manila: { name: 'Manila · Ermita', coordinates: [14.5843, 120.9813] },
  pasay: { name: 'Pasay · Mall of Asia', coordinates: [14.5353, 120.9829] },
  mandaluyong: { name: 'Mandaluyong · Boni', coordinates: [14.5738, 121.0486] },
};

export const branches = [
  { id: 'glorietta', name: 'Glorietta 4', address: 'Glorietta, Ayala Center, Makati', coordinates: [14.5506, 121.0263], status: 'open', unavailable: [] },
  { id: 'market-market', name: 'Market! Market!', address: 'McKinley Parkway, BGC, Taguig', coordinates: [14.5481, 121.0555], status: 'open', unavailable: ['spaghetti-pan'] },
  { id: 'farmers', name: 'Farmers Plaza', address: 'Araneta City, Cubao, Quezon City', coordinates: [14.6194, 121.0528], status: 'open', unavailable: ['mango-pie'] },
  { id: 'sm-manila', name: 'SM City Manila', address: 'Concepcion Street, Ermita, Manila', coordinates: [14.5901, 120.9815], status: 'unknown', unavailable: null },
  { id: 'moa', name: 'SM Mall of Asia', address: 'Seaside Boulevard, Bay City, Pasay', coordinates: [14.5353, 120.9823], status: 'open', unavailable: ['chicken-bucket'] },
  { id: 'light-mall', name: 'SM Light Mall', address: 'EDSA corner Madison Street, Mandaluyong', coordinates: [14.5731, 121.0473], status: 'unknown', unavailable: null },
  { id: 'w-city', name: 'W City Center', address: '30th Street, BGC, Taguig', coordinates: [14.5512, 121.0467], status: 'closed', unavailable: null },
];

export const deliveryPartners = [
  { name: 'GrabFood', url: 'https://www.grab.com/ph/food/', className: 'grab' },
  { name: 'foodpanda', url: 'https://www.foodpanda.ph/', className: 'panda' },
];

export const storeDirectory = 'https://stores.jfc.com.ph/jollibee.php';

export const sampleComments = [
  'The Chickenjoy was delicious.',
  'My order arrived late.',
  'The staff were accommodating.',
  'My order was missing an item.',
  'Masarap pero mahal.',
];
