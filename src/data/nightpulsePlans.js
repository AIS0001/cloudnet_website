// NightPulse subscription plans (price per month, billed annually).
export const NIGHTPULSE_PLANS = [
  {
    id: 'basic',
    title: 'Basic',
    subtitle: 'Perfect for Small Venues',
    price: 600,
    features: [
      '1 user account',
      '1 manager account',
      'Basic reports',
      'Up to 20 tables',
      'Easy menu and pricing setup',
      'Receipts and tax invoices',
      '24/7 support'
    ],
    addOns: [
      'Extra user account: ฿200 per account',
      'Kitchen printer: ฿200 per month'
    ]
  },
  {
    id: 'premium',
    title: 'Premium',
    subtitle: 'For Established Venues',
    price: 1100,
    popular: true,
    features: [
      'All Basic features',
      'Advanced reports',
      'Real-time stock control',
      'Sales and profit reports',
      'Export data to Excel / PDF',
      'Up to 50 tables',
      'Advanced menu management (UOM)',
      'Split / merge tables'
    ]
  },
  {
    id: 'enterprise',
    title: 'Enterprise',
    subtitle: 'For Large Scale Venues',
    price: 1500,
    features: [
      'All Premium features',
      'Unlimited user accounts',
      'Admin ID for software management',
      'Unlimited data uploads',
      'Unlimited tables',
      'License for 1 store',
      'Free store link',
      'KDS (Kitchen Display System) for orders'
    ]
  }
]
