import { Helmet } from 'react-helmet-async'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, CheckCircle, Zap, Package, Phone, Monitor, Cpu, Wifi, Smartphone, Coffee, MapPin, ChevronDown, Download, Info, Cog, LineChart, BrainCircuit, ShieldAlert, MessagesSquare, Gift } from 'lucide-react'
import ShareSection from '../components/ShareSection'
import CloudNetworkBackground from '../components/cloudnet/CloudNetworkBackground'
import ProductJourney from '../components/cloudnet/ProductJourney'
import AIEngineConnect from '../components/cloudnet/AIEngineConnect'
import BundlePackages from '../components/BundlePackages'
import { MACHINES, A10_SPECS, X1_SPECS, FREE_MONTH_OFFER, priceLabel } from '../data/hardware'
import { downloadMachinePdf } from '../utils/specSheetPdf'
import useHashScroll from '../utils/useHashScroll'
import { orderViaChat } from '../lib/orderChat'

const AI_BENEFITS = [
  { icon: LineChart, title: 'Predictive Sales Forecasting', desc: 'Anticipate busy periods and plan staffing and stock accordingly.' },
  { icon: BrainCircuit, title: 'Smart Automation', desc: 'Routine reordering and reporting handled for you.' },
  { icon: ShieldAlert, title: 'Anomaly Detection', desc: 'Flags unusual discounts, voids, or transaction patterns.' },
  { icon: MessagesSquare, title: 'AI Chat Insights', desc: 'Ask questions about your sales data, get instant plain-language answers.' }
]
import appMobilePos from '../assets/img/Applications/Mobile POS and tablet ordering.jpg'
import appPopupStores from '../assets/img/Applications/Pop-up stores and kiosks.png'
import appRestaurantReceipts from '../assets/img/Applications/Restaurant counter receipts.webp'
import appRetailCheckout from '../assets/img/Applications/Retail checkout counters.jpg'

const POSMachine = () => {
  const [searchParams] = useSearchParams()
  const [selectedModel, setSelectedModel] = useState(() =>
    Math.max(0, Object.keys(MACHINES).indexOf(searchParams.get('model')))
  )
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [expandedTab, setExpandedTab] = useState('detail')
  useHashScroll()

  const posMachines = [
    {
      ...MACHINES.x1,
      highlights: [
        '10.95" FHD multi-touch display (1920x1200)',
        'Android 14 with Google Play support',
        'Octa-core 2.3GHz processor, 4GB RAM + 64GB storage',
        '80mm Bluetooth printer base with auto cutter, 250 mm/s',
        'Strong magnetic snap design: lift the screen off and take it with you',
        'Dual cameras: 13MP rear and 2MP front',
        '4G, dual-band WiFi, Bluetooth, GPS and tap-on-screen NFC',
        '8000mAh battery for all-day use'
      ],
      specifications: X1_SPECS,
      applications: [
        { text: 'Retail checkout counters', image: appRetailCheckout },
        { text: 'Restaurant counter receipts', image: appRestaurantReceipts },
        { text: 'Mobile POS and tablet ordering', image: appMobilePos },
        { text: 'Pop-up stores and kiosks', image: appPopupStores }
      ],
      tabs: [
        { id: 'detail', label: 'Product Detail', icon: Info },
        { id: 'configuration', label: 'Product Configuration', icon: Cog },
        { id: 'download', label: 'Download', icon: Download },
        { id: 'description', label: 'Product Description', icon: Monitor }
      ],
      tabContent: {
        detail: {
          title: 'X1 Features Overview',
          items: [
            '10.95" in-cell FHD capacitive multi-touch display',
            'Magnetic screen that snaps on and off the printer base',
            'Android 14, 64-bit, with an MTK octa-core 2.3GHz processor',
            '4GB RAM and 64GB storage for fast, low-power operation',
            'Auto-cut thermal printer base connected over Bluetooth',
            'NFC tap on screen: Type A and B, Mifare and FeliCa',
            'Nano SIM and TF card slots, 2G/3G/4G and 2.4G/5G WiFi',
            'USB, RJ45, RJ11 and RJ12 ports for peripherals'
          ]
        },
        configuration: {
          title: 'Standard Package Includes',
          items: [
            'X1 POS Terminal x1',
            'Printer base with auto cutter x1',
            'Power adapter (5V / 2A) x1'
          ]
        },
        download: {
          title: 'Download Spec Sheet',
          items: [
            'Price and full technical specifications',
            'Key features and package contents'
          ]
        },
        description: {
          title: 'Complete Product Description',
          items: [
            'The X1 is an all-in-one Android desktop POS terminal for retail, hospitality, healthcare and more.',
            'Its magnetic design lets staff lift the screen from the base to take orders at the table, then snap it back at the counter.',
            'The printer base cuts receipts automatically and prints at up to 250 mm per second.',
            'NFC, dual cameras and 4G connectivity cover contactless payments, scanning and use away from WiFi.'
          ]
        }
      }
    },
    {
      ...MACHINES.a10,
      highlights: [
        '15.6" full HD display with ultra-narrow bezel design',
        'Fanless aluminum alloy body for silent operation',
        'Flexible OS options: Windows, Linux, or Android',
        'Modular peripherals support: printer, scanner, RFID, VFD',
        'Hidden wire base for clean counter setup',
        'Optional dual screen customer display'
      ],
      specifications: A10_SPECS,
      applications: [
        { text: 'Retail checkout counters', image: appRetailCheckout },
        { text: 'Restaurant counter receipts', image: appRestaurantReceipts },
        { text: 'Mobile POS and tablet ordering', image: appMobilePos },
        { text: 'Pop-up stores and kiosks', image: appPopupStores },
        { text: 'Quick service points', image: appRestaurantReceipts }
      ],
      tabs: [
        { id: 'detail', label: 'Product Detail', icon: Info },
        { id: 'configuration', label: 'Product Configuration', icon: Cog },
        { id: 'download', label: 'Download', icon: Download },
        { id: 'description', label: 'Product Description', icon: Monitor }
      ],
      tabContent: {
        detail: {
          title: 'A10 Features Overview',
          items: [
            '15.6" full HD display with slim bezel design',
            'Fanless aluminum body for silent, durable operation',
            'Flexible CPU options for Android or Windows builds',
            'Hidden cable management base keeps counters tidy',
            'Modular peripherals: scanner, printer, RFID, VFD',
            'Adjustable screen angle for ergonomic viewing',
            'Optional dual display for customer-facing use',
            'Rich I/O for peripherals without extra hubs'
          ]
        },
        configuration: {
          title: 'Standard Package Includes',
          items: [
            'A10 POS Terminal x1',
            'Power Cable and Adapter x1',
            'I/O Port Cover with hidden cable routing x1',
            'Documentation and Quick Start Guide x1',
            'Warranty and Support Information x1'
          ]
        },
        download: {
          title: 'Available Downloads',
          items: [
            'Device Driver Package (Windows/Android)',
            'Technical Documentation and User Manual',
            'System Setup and Configuration Guide',
            'Peripheral Integration Notes',
            'Troubleshooting and Support Guide'
          ]
        },
        description: {
          title: 'Complete Product Description',
          items: [
            'The A10 is a modern 15.6" POS terminal designed for small businesses and retail counters.',
            'Its fanless aluminum body and hidden wiring base create a clean, quiet, professional setup.',
            'Choose Android or Windows configurations to match your POS software and budget.',
            'Optional customer display, scanners, RFID, and VFD modules support flexible workflows.',
            'The full HD panel with adjustable viewing angle improves operator comfort and clarity.',
            'A10 delivers a compact yet powerful all-in-one solution for retail and hospitality.'
          ]
        }
      }
    },
    {
      ...MACHINES['gt90ez-pro'],
      highlights: [
        '8" HD capacitive touchscreen running Android 13 for smooth performance',
        'Built-in high-speed thermal printer for instant receipts',
        'Built-in NFC reader for fast contactless card and mobile payments',
        '4G / WiFi connectivity so you can take orders anywhere',
        'Long-lasting battery for full-day business operation',
        'Built-in camera with QR code scanning support',
        'Durable, ergonomic design with integrated kickstand',
        'Supports multiple payment methods for any business type'
      ],
      specifications: {
        'Display': '8" HD capacitive touchscreen',
        'Operating System': 'Android 13',
        'Printer': 'Built-in high-speed thermal printer',
        'NFC': 'Built-in NFC contactless payment reader',
        'Connectivity': '4G LTE / WiFi',
        'Scanner': 'Built-in camera with QR/barcode scanning',
        'Battery': 'Long-lasting rechargeable battery',
        'Charging Port': 'USB Type-C',
        'Build': 'Durable design with integrated kickstand',
        'Warranty': '1-year product warranty with after-sales support',
        'Ideal For': 'Restaurants, cafes, retail stores, and pop-up shops'
      },
      applications: [
        { text: 'Restaurant counter checkout', image: appRestaurantReceipts },
        { text: 'Retail checkout counters', image: appRetailCheckout },
        { text: 'Mobile POS and tablet ordering', image: appMobilePos },
        { text: 'Pop-up stores and kiosks', image: appPopupStores },
        { text: 'Cafes and quick service outlets', image: appRestaurantReceipts }
      ],
      tabs: [
        { id: 'detail', label: 'Product Detail', icon: Info },
        { id: 'configuration', label: 'Product Configuration', icon: Cog },
        { id: 'download', label: 'Download', icon: Download },
        { id: 'description', label: 'Product Description', icon: Monitor }
      ],
      tabContent: {
        detail: {
          title: 'GT90EZ Pro Features Overview',
          items: [
            '8" HD capacitive touchscreen for clear, responsive operation',
            'Android 13 operating system for stable, smooth performance',
            'Built-in high-speed thermal printer for quick receipt printing',
            'Built-in NFC reader supports tap-to-pay card and mobile wallets',
            '4G / WiFi connectivity keeps the device online at all times',
            'Long-lasting battery supports a full day of continuous use',
            'Built-in camera enables QR code and barcode scanning',
            'Rugged, textured body with integrated kickstand for countertop use'
          ]
        },
        configuration: {
          title: 'Standard Package Includes',
          items: [
            'GT90EZ Pro Tablet POS Terminal x1',
            'Built-in Thermal Printer (Pre-installed) x1',
            'Power Adapter and Charging Cable x1',
            'USB Type-C Cable x1',
            'Quick Start Guide and Documentation x1',
            '1-Year Warranty Card x1'
          ]
        },
        download: {
          title: 'Available Downloads',
          items: [
            'Device Driver and Firmware Package (Android)',
            'Technical Documentation and User Manual',
            'POS Software Setup Guide',
            'Thermal Printer Driver and SDK',
            'NFC Payment Integration Guide',
            'Troubleshooting and Support Guide'
          ]
        },
        description: {
          title: 'Complete Product Description',
          items: [
            'The GT90EZ Pro is a complete all-in-one Tablet POS solution built for fast-moving businesses of every size.',
            'Its 8" HD touchscreen runs on Android 13, giving you a smooth, app-friendly interface for billing and management.',
            'A built-in high-speed thermal printer prints receipts instantly without any extra cables or accessories.',
            'The integrated NFC reader makes accepting contactless card and mobile wallet payments fast and secure.',
            '4G and WiFi connectivity ensure the device stays online whether on the counter or out in the field.',
            'A long-lasting battery and durable, ergonomic build with a kickstand make it reliable for all-day use.',
            'Starting from just ฿10,650, the GT90EZ Pro delivers premium POS performance backed by a 1-year warranty and dedicated after-sales support.',
            'Perfect for restaurants, cafes, retail shops, and pop-up stores looking for a smart, all-in-one POS solution.'
          ]
        }
      }
    },
    {
      ...MACHINES['gt81ez-pro'],
      highlights: [
        'Compact handheld design for mobile order taking and billing',
        'Android 13 operating system for fast, stable performance',
        'Built-in thermal printer for instant on-the-spot receipts',
        '4G connectivity keeps you connected wherever you go',
        'Long-lasting battery for all-day mobile use',
        'Durable, rugged build designed for daily business use',
        '1-year warranty with dedicated after-sales support'
      ],
      specifications: {
        'Display': 'Handheld touchscreen display',
        'Operating System': 'Android 13',
        'Printer': 'Built-in high-speed thermal printer',
        'Connectivity': '4G LTE / WiFi',
        'Battery': 'Long-lasting rechargeable battery',
        'Charging Port': 'USB Type-C',
        'Build': 'Durable, portable handheld design',
        'Warranty': '1-year product warranty with after-sales support',
        'Ideal For': 'Restaurants, cafes, retail shops, and delivery/field service teams'
      },
      applications: [
        { text: 'Mobile order taking and billing', image: appMobilePos },
        { text: 'Restaurant counter receipts', image: appRestaurantReceipts },
        { text: 'Retail checkout on the move', image: appRetailCheckout },
        { text: 'Pop-up stores and outdoor events', image: appPopupStores }
      ],
      tabs: [
        { id: 'detail', label: 'Product Detail', icon: Info },
        { id: 'configuration', label: 'Product Configuration', icon: Cog },
        { id: 'download', label: 'Download', icon: Download },
        { id: 'description', label: 'Product Description', icon: Monitor }
      ],
      tabContent: {
        detail: {
          title: 'GT81EZ Pro Features Overview',
          items: [
            'Compact, lightweight handheld design built for mobility',
            'Android 13 operating system for fast and reliable performance',
            'Built-in high-speed thermal printer for instant receipt printing',
            '4G LTE / WiFi connectivity for use anywhere in or out of store',
            'Long-lasting battery supports extended mobile operation',
            'Durable, rugged housing built to withstand daily business use',
            'Backed by 1-year warranty and dedicated after-sales support'
          ]
        },
        configuration: {
          title: 'Standard Package Includes',
          items: [
            'GT81EZ Pro Mobile Terminal POS x1',
            'Built-in Thermal Printer (Pre-installed) x1',
            'Power Adapter and Charging Cable x1',
            'USB Type-C Cable x1',
            'Quick Start Guide and Documentation x1',
            '1-Year Warranty Card x1'
          ]
        },
        download: {
          title: 'Available Downloads',
          items: [
            'Device Driver and Firmware Package (Android)',
            'Technical Documentation and User Manual',
            'POS Software Setup Guide',
            'Thermal Printer Driver and SDK',
            'Troubleshooting and Support Guide'
          ]
        },
        description: {
          title: 'Complete Product Description',
          items: [
            'The GT81EZ Pro is a compact mobile terminal POS designed for businesses that need to take orders and payments on the move.',
            'Running Android 13, it delivers fast, stable performance for POS apps and back-office software.',
            'A built-in high-speed thermal printer means receipts are ready instantly, with no extra hardware required.',
            '4G LTE and WiFi connectivity keep the device online whether you are in-store, at an event, or out on delivery.',
            'A long-lasting battery and durable, portable build make it ideal for full-day mobile operations.',
            'Starting from just ฿7,560, the GT81EZ Pro is a cost-effective choice for restaurants, cafes, retail shops, and field service teams.',
            'Every unit is backed by a 1-year warranty and CloudNet\'s dedicated after-sales support team.'
          ]
        }
      }
    }
  ]

  const posMachine = posMachines[selectedModel]

  // Opens Clario with this machine attached.
  const handleOrder = (event) => {
    const opened = orderViaChat({
      title: posMachine.name,
      price: priceLabel(posMachine),
      items: [`1 x ${posMachine.name}`],
      image: posMachine.images[0],
      offer: '1 month free NightPulse POS subscription'
    })
    if (opened) event.preventDefault()
  }

  return (
    <div>
      <Helmet>
        <title>POS Machine Catalog - CloudNet Softwares | Professional Point of Sale Terminals</title>
        <meta
          name="description"
          content="POS machine prices in Thailand: X1, A10, GT90EZ Pro and GT81EZ Pro terminals, plus bundle packages with printer, cash drawer and kitchen display. Free 1 month of NightPulse POS."
        />
        <meta
          name="keywords"
          content="POS machine, POS terminal, point of sale, restaurant POS, retail POS, POS price, POS bundle, touch screen"
        />
        <link rel="canonical" href="https://www.cloudnetsoftwares.com/products/pos-machine" />
        <meta property="og:title" content="POS Machine Catalog - Professional Point of Sale Terminals" />
        <meta
          property="og:description"
          content="Explore our range of professional POS machines for business solutions."
        />
        <meta property="og:url" content="https://www.cloudnetsoftwares.com/products/pos-machine" />
      </Helmet>

      {/* Hero */}
      <section className="pt-32 pb-10 bg-gradient-to-br from-orange-50 to-white">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            POS <span className="text-orange-600">Machine</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Professional point-of-sale terminals designed for retail, restaurants, and hospitality businesses.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="#bundles" className="btn-primary inline-flex items-center gap-2">
              <Package size={18} />
              View Bundle Packages
            </a>
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-gray-800">
              <Gift size={18} className="text-orange-600" />
              {FREE_MONTH_OFFER}
            </p>
          </div>
        </div>
      </section>

      {/* Product Journey Strip */}
      <section className="py-8 bg-slate-950">
        <div className="container mx-auto px-4">
          <ProductJourney stages={['Business', 'POS', 'Sales', 'Data', 'Analytics', 'Growth']} />
        </div>
      </section>

      {/* Catalog */}
      <section className="pb-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Model Tabs */}
            <div className="lg:col-span-1">
              <div className="sticky top-32 space-y-3">
                <h3 className="text-xl font-bold text-gray-900 mb-4">POS Models</h3>
                {posMachines.map((item, idx) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedModel(idx)
                      setCurrentImageIndex(0)
                    }}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-300 ${
                      selectedModel === idx
                        ? 'bg-orange-600 text-white border-orange-600 shadow-lg'
                        : 'bg-white text-gray-900 border-gray-200 hover:border-orange-300 hover:shadow-md'
                    }`}
                  >
                    <div className="font-bold text-sm md:text-base">{item.model}</div>
                    <div className={`text-xs mt-1 ${selectedModel === idx ? 'text-orange-100' : 'text-gray-500'}`}>
                      {item.name}
                    </div>
                    <div className={`text-sm font-bold mt-1 ${selectedModel === idx ? 'text-white' : 'text-orange-600'}`}>
                      {priceLabel(item)}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column */}
            <div className="lg:col-span-3">
                <div className="grid lg:grid-cols-2 gap-10">
                  {/* Image Slider */}
                  <div className="bg-gray-50 rounded-2xl border-2 border-gray-200 p-6">
                    <div className="relative group flex items-center justify-center min-h-[520px]">
                      <motion.img
                        key={posMachine.images[currentImageIndex]}
                        src={posMachine.images[currentImageIndex]}
                        alt={`${posMachine.name} - Image ${currentImageIndex + 1}`}
                        className="w-full h-full object-contain"
                        initial={{ opacity: 0, x: 40, scale: 0.94 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      />
                      {posMachine.images.length > 1 && (
                        <>
                        <button
                          onClick={() => setCurrentImageIndex((prev) => (prev === 0 ? posMachine.images.length - 1 : prev - 1))}
                          className="absolute left-4 top-1/2 -translate-y-1/2 bg-orange-600 hover:bg-orange-700 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                          aria-label="Previous image"
                        >
                          <ChevronLeft size={20} />
                        </button>
                        <button
                          onClick={() => setCurrentImageIndex((prev) => (prev === posMachine.images.length - 1 ? 0 : prev + 1))}
                          className="absolute right-4 top-1/2 -translate-y-1/2 bg-orange-600 hover:bg-orange-700 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                          aria-label="Next image"
                        >
                          <ChevronRight size={20} />
                        </button>
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                          {posMachine.images.map((_, idx) => (
                            <button
                              key={idx}
                              onClick={() => setCurrentImageIndex(idx)}
                              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                idx === currentImageIndex ? 'bg-orange-600 w-6' : 'bg-gray-300 hover:bg-gray-400'
                              }`}
                              aria-label={`Go to image ${idx + 1}`}
                            />
                          ))}
                        </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="bg-gradient-to-br from-orange-50 to-white rounded-2xl border-2 border-gray-200 p-8">
                    <div className="mb-6">
                      <h2 className="text-3xl font-bold text-gray-900 mb-2">{posMachine.name}</h2>
                      <p className="text-lg text-gray-600 mb-2">Model: {posMachine.model}</p>
                      <p className="text-2xl font-bold text-orange-600">{priceLabel(posMachine)}</p>
                      <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-orange-100 px-3 py-2 text-sm font-semibold text-orange-800">
                        <Gift size={16} className="flex-shrink-0" />
                        1 month free NightPulse POS subscription
                      </p>
                    </div>

                    <div className="space-y-3 mb-8">
                      {posMachine.highlights.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-3">
                          <CheckCircle className="text-orange-600 mt-1" size={18} />
                          <p className="text-gray-700">{item}</p>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => downloadMachinePdf(posMachine)}
                      className="mb-4 w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                    >
                      <Download size={18} />
                      Download Spec Sheet (PDF)
                    </button>

                    <div className="flex flex-col sm:flex-row gap-4">
                      <a href="/contact" onClick={handleOrder} className="btn-primary inline-flex items-center justify-center gap-2">
                        <Zap size={18} />
                        Order Now
                      </a>
                      <a href="/contact" className="border-2 border-orange-500 text-orange-600 px-6 py-3 rounded-lg font-semibold hover:bg-orange-50 transition-colors inline-flex items-center justify-center gap-2">
                        <Phone size={18} />
                        Talk to Sales
                      </a>
                    </div>
                  </div>
                </div>

              {posMachine.specifications && (
                <div className="mt-12 bg-white rounded-2xl border-2 border-gray-200">
                  <div className="border-b px-6 py-4 flex items-center gap-2">
                    <Monitor className="text-orange-600" size={20} />
                    <h3 className="text-xl font-bold text-gray-900">Specifications</h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-x-10 gap-y-4 p-6">
                    {Object.entries(posMachine.specifications).map(([label, value]) => (
                      <div key={label} className="flex justify-between border-b border-gray-100 pb-2">
                        <span className="text-gray-600 font-medium">{label}</span>
                        <span className="text-gray-900 font-semibold text-right max-w-[60%]">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {posMachine.tabs && (
                <div className="mt-12 bg-white rounded-2xl border-2 border-gray-200">
                  {/* Tab Buttons */}
                  <div className="flex flex-wrap border-b">
                    {posMachine.tabs.map((tab) => {
                      const TabIcon = tab.icon
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setExpandedTab(tab.id)}
                          className={`flex items-center gap-2 px-6 py-4 font-semibold transition-all duration-300 border-b-2 ${
                            expandedTab === tab.id
                              ? 'text-orange-600 border-orange-600 bg-orange-50'
                              : 'text-gray-600 border-transparent hover:text-orange-500'
                          }`}
                        >
                          <TabIcon size={18} />
                          <span className="hidden sm:inline">{tab.label}</span>
                        </button>
                      )
                    })}
                  </div>

                  {/* Tab Content */}
                  <div className="p-8">
                    {posMachine.tabContent && expandedTab in posMachine.tabContent && (
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-6">
                          {posMachine.tabContent[expandedTab].title}
                        </h3>
                        {expandedTab === 'download' && (
                          <button
                            type="button"
                            onClick={() => downloadMachinePdf(posMachine)}
                            className="btn-primary mb-6 inline-flex items-center gap-2"
                          >
                            <Download size={18} />
                            Download {posMachine.model} PDF
                          </button>
                        )}
                        <ul className="space-y-3">
                          {posMachine.tabContent[expandedTab].items.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-3 text-gray-700">
                              <CheckCircle size={20} className="text-orange-600 mt-0.5 flex-shrink-0" />
                              <span className="leading-relaxed">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {posMachine.applications && (
                <div className="mt-10">
                  <div className="bg-gradient-to-br from-orange-50 to-white rounded-2xl border-2 border-gray-200 p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-6">Applications</h3>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {posMachine.applications.map((item, idx) => (
                        <div key={idx} className="bg-white rounded-lg overflow-hidden border border-orange-200 hover:shadow-md transition-shadow group">
                          <div className="relative h-28 overflow-hidden">
                            <img
                              src={item.image}
                              alt={item.text}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
                          </div>
                          <div className="p-4">
                            <p className="text-gray-700 text-sm font-medium leading-relaxed">{item.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <BundlePackages />

      {/* Share Section */}
      <ShareSection productName="POS Machine" />

      {/* CloudNet AI Engine Integration Section */}
      <section className="py-20 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden">
        <CloudNetworkBackground density="low" />
        <div className="container mx-auto px-4 relative">
          <AIEngineConnect product="CloudNet POS" benefits={AI_BENEFITS} />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-br from-orange-50 to-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Need Help Choosing the <span className="text-orange-600">Right POS?</span>
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Contact our sales team for expert guidance and custom configurations
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/contact" className="btn-primary inline-flex items-center justify-center gap-2">
              <Phone size={18} />
              Contact Sales
            </a>
            <a href="/contact" className="border-2 border-orange-500 text-orange-600 px-6 py-3 rounded-lg font-semibold hover:bg-orange-50 transition-colors inline-flex items-center justify-center gap-2">
              Schedule Demo
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}

export default POSMachine
