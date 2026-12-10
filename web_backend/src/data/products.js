/** What CloudNet sells. Used for "interested products" on leads, the AI assistant and llms.txt. Keep paths in step with src/App.jsx. */
const PRODUCTS = [
  { ref: 'nightpulse', title: 'NightPulse POS', url: '/products/nightpulse', category: 'Software', summary: 'POS for restaurants, cafes, bars, clubs and karaoke venues with billing, inventory, room and commission management.' },
  { ref: 'navigo', title: 'Navigo', url: '/products/navigo', category: 'Software', summary: 'Booking, quotation and reporting software with staff and customer portals.' },
  { ref: 'erp-solution', title: 'CloudNet ERP Solution', url: '/products/erp-solution', category: 'Software', summary: 'ERP for inventory, finance, supply chain and analytics.' },
  { ref: 'clario-ai', title: 'Clario AI', url: '/clario-ai', category: 'Software', summary: 'AI business assistant that answers questions from your CloudNet product data by voice or text.' },
  { ref: 'cloudscreen', title: 'CloudScreen', url: '/products/cloudscreen', category: 'Software', summary: 'Digital signage and LED screen management from the cloud.' },
  { ref: 'cloudeye', title: 'CloudEye', url: '/products/cloudeye', category: 'Software', summary: 'AI people and vehicle counting from live cameras.' },
  { ref: 'datavault', title: 'DataVault 360', url: '/products/datavault', category: 'Software', summary: 'Automatic, secure Tally backups.' },
  { ref: 'access-gate-system', title: 'Access Gate System', url: '/products/access-gate-system', category: 'System', summary: 'Entry and exit gate access control with face recognition, RFID and QR codes.' },
  { ref: 'pos-machine', title: 'POS Machine', url: '/products/pos-machine', category: 'Hardware', summary: 'POS terminals and handheld devices.' },
  { ref: 'kiosk-machine', title: 'Kiosk Machine', url: '/products/kiosk-machine', category: 'Hardware', summary: 'Self-service ordering kiosks.' },
  { ref: 'printer', title: 'Receipt Printers', url: '/products/printer', category: 'Hardware', summary: 'Thermal receipt printers.' },
  { ref: 'thermal-paper', title: 'Thermal Paper', url: '/products/thermal-paper', category: 'Hardware', summary: 'Thermal paper rolls for receipt printers.' },
  { ref: 'private-server', title: 'Private Server', url: '/services/private-server', category: 'Service', summary: 'Private server hosting.' },
  { ref: 'custom-software', title: 'Custom Software Development', url: '/services', category: 'Service', summary: 'Web, mobile and custom software development.' },
];

const SITE_PAGES = [
  ['/', 'Home'], ['/about', 'About'], ['/services', 'Services'], ['/products', 'Products'], ['/portfolio', 'Portfolio'], ['/contact', 'Contact'],
  ['/jobs-vacancy', 'Jobs'], ['/freelancer-reseller-program', 'Reseller program'], ['/resources/food-cost-calculator', 'Food cost calculator'],
  ['/resources/profit-loss-calculator', 'Profit and loss calculator'],
].map(([path, label]) => ({ path, label }));

module.exports = { PRODUCTS, SITE_PAGES };
