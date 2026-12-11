// Single source for hardware prices and bundle packages.
// Used by the Products page, the POS Machine page and the PDF spec sheets.
import a10Img from '../assets/img/POS Machine/A10/A10.jpg'

export const formatTHB = (amount) => `฿${amount.toLocaleString('en-US')}`

export const FREE_MONTH_OFFER = '1 month free NightPulse POS subscription with every POS machine or bundle'

const X1_IMAGES = [
  '/img/x1/x1-front.jpg',
  '/img/x1/x1-printer-base.jpg',
  '/img/x1/x1-rear.jpg',
  '/img/x1/x1-magnetic.jpg'
]

const A10_IMAGES = [
  '/img/a10/a10-terminal.jpg',
  '/img/a10/a10-rear-angle.jpg',
  '/img/a10/a10-rear.jpg',
  '/img/a10/a10-side.jpg',
  '/img/a10/a10-top.jpg',
  a10Img
]


export const MACHINES = {
  x1: {
    id: 'x1',
    model: 'X1',
    name: 'X1 All-in-One POS Terminal',
    price: 13900,
    images: X1_IMAGES,
    summary: '10.95" FHD Android 14 terminal with magnetic snap design, 80mm auto-cut printer base and NFC.'
  },
  a10: {
    id: 'a10',
    model: 'A10',
    name: 'A10 15.6" POS Terminal',
    price: 18499,
    images: A10_IMAGES,
    summary: '15.6" full HD all-in-one touch terminal in a fanless aluminium body. Android or Windows.'
  },
  'gt90ez-pro': {
    id: 'gt90ez-pro',
    model: 'GT90EZ Pro',
    name: 'GT90EZ Pro Tablet POS',
    price: 10650,
    startingFrom: true,
    images: ['/img/gt90ez-pro/gt90ez-pro-device.jpg'],
    summary: 'Android 13 tablet POS with built-in printer, NFC and 4G / WiFi.'
  },
  'gt81ez-pro': {
    id: 'gt81ez-pro',
    model: 'GT81EZ Pro',
    name: 'GT81EZ Pro Mobile Terminal POS',
    price: 7560,
    startingFrom: true,
    images: ['/img/gt81ez-pro/gt81ez-pro-device.jpg'],
    summary: 'Handheld Android 13 terminal with built-in printer and 4G for orders on the move.'
  }
}

export const priceLabel = (item) => `${item.startingFrom ? 'Starting from ' : ''}${formatTHB(item.price)}`

export const A10_SPECS = {
  'Display': '15.6" TFT-LED, 1920x1080',
  'CPU Options': 'RK3568 (Android) or N5095/N97/N100/J6412/Core i3/i5/i7',
  'Operating System': 'Android 11/13, Windows 10/11, Linux',
  'Memory': '2GB/4GB/8GB (Android) or 4GB DDR4 (Windows)',
  'Storage': '32/64/128GB (Android) or 128/256/512GB SSD',
  'Optional 2nd Display': '10.1" (1280x800) or 11.6" (1366x768)',
  'Wireless': '2.4G + 5G WiFi (optional)',
  'I/O Ports': 'USB, COM, RJ45, audio, DC-in, HDMI/VGA (varies)',
  'Body': 'Aluminum alloy with hidden cable management',
  'Weight': 'Approx. 4.75 kg'
}

export const X1_SPECS = {
  'Operating System': 'Android 14, 64-bit (Google Play supported)',
  'Processor': 'MTK Octa-core 2.3GHz',
  'Memory': '4GB RAM + 64GB ROM',
  'Display': '10.95" FHD in-cell capacitive multi-touch, 1920x1200',
  'Camera': '2MP front (fixed focus) + 13MP rear (auto focus)',
  'Printer': '80mm Bluetooth thermal printer base with auto cutter',
  'Print Speed': '250 mm/s',
  'Paper Roll': '60 mm',
  'Card Slots': '2 x Nano SIM, or 1 x TF + 1 x SIM',
  'Mobile Network': '2G / 3G / 4G',
  'WiFi': '2.4GHz and 5GHz',
  'Bluetooth': '3.0 / 4.2 / 5.1 BLE',
  'GPS': 'GPS, A-GPS',
  'NFC': 'Tap on screen. Type A and B, Mifare, FeliCa (ISO/IEC 14443, ISO 15693)',
  'Speaker': '2 x 2W',
  'Battery': 'Non-removable lithium polymer, 4.4V / 8000mAh',
  'Adapter': 'Input AC 100-240V, output DC 5V / 2A',
  'Ports': '1 x DC, 2 x USB Type-A, 1 x RJ45, 1 x RJ11, 1 x RJ12',
  'Operating Temperature': '-10 to 50°C',
  'Storage Temperature': '-20 to 60°C',
  'Dimensions': '255 x 166 x 11.35 mm',
  'Weight': '750 g',
  'Certificates': 'FCC, CE, RoHS'
}

// Printers sold on their own.
export const PRINTERS = {
  'cashier-printer': {
    id: 'cashier-printer',
    model: 'Cashier Printer',
    name: 'Cashier Receipt Printer',
    price: 3500,
    images: ['/img/printer/receipt-printer-front.jpg'],
    summary: 'Desktop thermal receipt printer for the cashier counter.',
    highlights: [
      'Thermal receipt printing for the cashier counter',
      'Front paper feed button and power switch',
      'Paper, error and power status lights',
      'Top-opening cover for quick paper loading'
    ],
    specifications: {
      'Type': 'Desktop thermal receipt printer',
      'Use': 'Customer receipts at the cashier counter',
      'Controls': 'Power switch and paper feed button',
      'Status Lights': 'Paper, error and power indicators',
      'Paper Loading': 'Top-opening cover'
    }
  },
  'kitchen-printer': {
    id: 'kitchen-printer',
    model: 'Kitchen Printer',
    name: 'Kitchen Printer with Beep Sound',
    price: 4000,
    images: ['/img/printer/receipt-printer-open.jpg', '/img/printer/kitchen-printer-ports.jpg'],
    summary: 'Thermal kitchen printer that beeps when a new order arrives.',
    highlights: [
      'Beep sound alerts the kitchen to every new order',
      'Flip-up protective cover over the paper outlet',
      'USB, serial and LAN connections',
      'Cash drawer port'
    ],
    specifications: {
      'Type': 'Thermal kitchen order printer',
      'Order Alert': 'Built-in beep sound',
      'Interfaces': 'USB, serial (RS-232), LAN',
      'Cash Drawer Port': 'Yes',
      'Cover': 'Flip-up protective cover'
    }
  }
}

// Parts that can appear in a bundle.
export const BUNDLE_ITEMS = {
  pos: {
    name: 'All-in-one Touch POS Terminal (A10)',
    image: A10_IMAGES[0],
    images: A10_IMAGES,
    specs: A10_SPECS
  },
  posWithPrinter: {
    name: 'All-in-one Touch POS Terminal (A10) with built-in printer',
    image: A10_IMAGES[0],
    images: A10_IMAGES,
    specs: { ...A10_SPECS, 'Printer': 'Built-in thermal receipt printer' }
  },
  receiptPrinter: {
    name: 'Receipt Printer',
    image: PRINTERS['cashier-printer'].images[0],
    images: PRINTERS['cashier-printer'].images,
    specs: PRINTERS['cashier-printer'].specifications
  },
  cashDrawer: {
    name: 'Cash Drawer',
    image: '/img/cash-drawer/cash-drawer.jpg',
    specs: {
      'Type': 'POS cash drawer with note and coin compartments',
      'Security': 'Key lock'
    }
  },
  kitchenPrinter: {
    name: 'Kitchen Printer',
    image: PRINTERS['kitchen-printer'].images[0],
    images: PRINTERS['kitchen-printer'].images,
    specs: PRINTERS['kitchen-printer'].specifications
  },
  kds: {
    name: 'KDS Kitchen Display Screen',
    image: '/img/kds/kds-screen.jpg',
    images: ['/img/kds/kds-screen.jpg', '/img/kds/kds-kitchen.jpg'],
    specs: {
      'Type': 'Kitchen Display System screen',
      'Use': 'Shows incoming orders to kitchen staff on screen'
    }
  }
}

export const BUNDLES = [
  { id: 'bundle-01', number: '01', name: 'POS Terminal', price: 18499, items: ['pos'] },
  { id: 'bundle-02', number: '02', name: 'POS + Receipt Printer', price: 20499, items: ['pos', 'receiptPrinter'] },
  { id: 'bundle-03', number: '03', name: 'POS + Receipt Printer + Cash Drawer', price: 23490, items: ['pos', 'receiptPrinter', 'cashDrawer'] },
  { id: 'bundle-04', number: '04', name: 'POS with Built-in Printer + Cash Drawer', price: 22490, items: ['posWithPrinter', 'cashDrawer'] },
  { id: 'bundle-05', number: '05', name: 'POS + Receipt Printer + Cash Drawer + Kitchen Printer', price: 29490, items: ['pos', 'receiptPrinter', 'cashDrawer', 'kitchenPrinter'] },
  { id: 'bundle-06', number: '06', name: 'POS + Receipt Printer + Cash Drawer + KDS Screen', price: 34490, items: ['pos', 'receiptPrinter', 'cashDrawer', 'kds'] }
]
