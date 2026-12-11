// Generates and downloads a brochure-style PDF for a machine, printer, bundle or plan.
// jsPDF is loaded on demand so it doesn't weigh down the page.
import logoUrl from '../assets/img/logoblack.png'
import { FREE_MONTH_OFFER, BUNDLE_ITEMS, formatTHB, priceLabel } from '../data/hardware'

const ORANGE = [234, 88, 12]
const NAVY = [15, 23, 42]
const WHITE = [255, 255, 255]
const GREY = [100, 116, 139]
const CREAM = [255, 244, 235]
const MARGIN = 14
const LOGO_RATIO = 456 / 128
const FOOTER_HEIGHT = 17

const WHY_US = [
  ['Easy to Use', 'Touch screen your staff learn quickly'],
  ['Reliable', 'Built for long daily business use'],
  ['Cloud Connected', 'Real-time sales data with NightPulse'],
  ['Local Support', 'Our team helps you set up and run']
]

// The built-in PDF fonts have no Thai Baht glyph.
const pdfText = (value) => String(value).replace(/฿([\d,]+)/g, '$1 Baht')

const openImage = (src) =>
  new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })

// Re-encodes a photo as a smaller JPEG on a white background.
const loadPhoto = async (src) => {
  const img = src ? await openImage(src) : null
  if (!img) return null
  const scale = Math.min(1, 700 / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * scale)
  canvas.height = Math.round(img.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  return { data: canvas.toDataURL('image/jpeg', 0.9), ratio: canvas.width / canvas.height }
}

const text = (doc, value, x, y, { size = 10, color = NAVY, bold = false, ...options } = {}) => {
  doc.setFont('helvetica', bold ? 'bold' : 'normal')
  doc.setFontSize(size)
  doc.setTextColor(...color)
  doc.text(value, x, y, options)
}

const box = (doc, x, y, w, h, color, radius = 0) => {
  doc.setFillColor(...color)
  if (radius) doc.roundedRect(x, y, w, h, radius, radius, 'F')
  else doc.rect(x, y, w, h, 'F')
}

// Places a photo centred inside a w x h area without stretching it.
const fitPhoto = (doc, photo, x, y, w, h) => {
  const height = Math.min(h, w / photo.ratio)
  const width = height * photo.ratio
  doc.addImage(photo.data, 'JPEG', x + (w - width) / 2, y + (h - height) / 2, width, height)
}

const addHeader = (doc, logo, pageWidth) => {
  box(doc, 0, 0, pageWidth, 3, ORANGE)
  if (logo) doc.addImage(logo, 'PNG', MARGIN, 8, 15 * LOGO_RATIO, 15, 'logo')
  text(doc, 'www.cloudnetsoftwares.com', pageWidth - MARGIN, 14, { size: 10, bold: true, align: 'right' })
  text(doc, '+66-948712350', pageWidth - MARGIN, 20, { size: 10, color: ORANGE, bold: true, align: 'right' })
}

const addSectionTitle = (doc, title, y) => {
  const center = doc.internal.pageSize.getWidth() / 2
  text(doc, title.toUpperCase(), center, y, { size: 13, bold: true, align: 'center' })
  box(doc, center - 11, y + 2.5, 22, 1.2, ORANGE, 0.6)
}

// Dark banner with the name and price on the left and the main photo on the right.
const addHero = (doc, { badge, title, subtitle, price, priceNote }, photo, pageWidth) => {
  const top = 28
  box(doc, 0, top, pageWidth, 92, NAVY)
  box(doc, 0, top + 92, pageWidth, 1.5, ORANGE)
  const textWidth = photo ? 98 : pageWidth - MARGIN * 2

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  const badgeWidth = doc.getTextWidth(badge.toUpperCase()) + 10
  box(doc, MARGIN, top + 9, badgeWidth, 7.5, ORANGE, 3.75)
  text(doc, badge.toUpperCase(), MARGIN + 5, top + 14, { size: 9, color: WHITE, bold: true })

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(21)
  const titleLines = doc.splitTextToSize(pdfText(title), textWidth).slice(0, 3)
  text(doc, titleLines, MARGIN, top + 27, { size: 21, color: WHITE, bold: true })
  let y = top + 27 + titleLines.length * 8.5

  if (subtitle && titleLines.length < 3) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9.5)
    const lines = doc.splitTextToSize(pdfText(subtitle), textWidth).slice(0, 2)
    text(doc, lines, MARGIN, y, { size: 9.5, color: [203, 213, 225] })
  }

  y = top + 64
  box(doc, MARGIN, y, 80, 21, ORANGE, 3)
  text(doc, priceNote ? priceNote.toUpperCase() : 'PRICE', MARGIN + 6, y + 6.5, { size: 8, color: WHITE, bold: true })
  text(doc, pdfText(price), MARGIN + 6, y + 16, { size: 20, color: WHITE, bold: true })

  if (photo) {
    const cx = pageWidth - MARGIN - 41
    const cy = top + 46
    doc.setFillColor(...ORANGE)
    doc.circle(cx, cy, 42, 'F')
    doc.setFillColor(...WHITE)
    doc.circle(cx, cy, 39, 'F')
    fitPhoto(doc, photo, cx - 26, cy - 26, 52, 52)
  }
  return top + 93.5
}

const addOffer = (doc, offer, y, pageWidth) => {
  box(doc, MARGIN, y, pageWidth - MARGIN * 2, 15, CREAM, 3)
  box(doc, MARGIN + 3, y + 3.5, 18, 8, ORANGE, 4)
  text(doc, 'FREE', MARGIN + 12, y + 8.9, { size: 9, color: WHITE, bold: true, align: 'center' })
  text(doc, pdfText(offer), (pageWidth + 22) / 2, y + 9.3, { size: 10.5, color: ORANGE, bold: true, align: 'center' })
}

// A row of product cards, up to four wide. Returns the y below them.
const addCards = (doc, cards, top, pageWidth) => {
  const gap = 4
  const perRow = Math.min(cards.length, 4)
  const width = Math.min(58, (pageWidth - MARGIN * 2 - gap * (perRow - 1)) / perRow)
  const height = 52
  const left = (pageWidth - (perRow * width + (perRow - 1) * gap)) / 2

  cards.slice(0, 4).forEach((card, i) => {
    const x = left + i * (width + gap)
    doc.setDrawColor(226, 232, 240)
    doc.setLineWidth(0.4)
    doc.setFillColor(...WHITE)
    doc.roundedRect(x, top, width, height, 3, 3, 'FD')
    box(doc, x + 8, top, width - 16, 1.4, ORANGE, 0.7)

    const photoHeight = card.name ? 32 : height - 8
    if (card.photo) fitPhoto(doc, card.photo, x + 3, top + 4, width - 6, photoHeight)

    if (card.name) {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8.5)
      const lines = doc.splitTextToSize(card.name, width - 5).slice(0, 3)
      text(doc, lines, x + width / 2, top + 41, { size: 8.5, bold: true, align: 'center' })
    }
  })
  return top + height
}

// Four coloured tiles explaining why to buy from CloudNet.
const addWhyUs = (doc, top, pageWidth) => {
  const gap = 3
  const width = (pageWidth - MARGIN * 2 - gap * 3) / 4
  WHY_US.forEach(([title, detail], i) => {
    const x = MARGIN + i * (width + gap)
    box(doc, x, top, width, 27, NAVY, 3)
    doc.setFillColor(...ORANGE)
    doc.circle(x + width / 2, top + 6.5, 3.2, 'F')
    text(doc, String(i + 1), x + width / 2, top + 7.6, { size: 8, color: WHITE, bold: true, align: 'center' })
    text(doc, title, x + width / 2, top + 15, { size: 9, color: WHITE, bold: true, align: 'center' })
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    text(doc, doc.splitTextToSize(detail, width - 6), x + width / 2, top + 20, { size: 7.5, color: [203, 213, 225], align: 'center' })
  })
}

// Bullet points in two columns.
const addFeatureList = (doc, features, top, pageWidth) => {
  const columnWidth = (pageWidth - MARGIN * 2 - 6) / 2
  let y = top
  for (let i = 0; i < Math.min(features.length, 8); i += 2) {
    let rowLines = 1
    features.slice(i, i + 2).forEach((feature, column) => {
      const x = MARGIN + column * (columnWidth + 6)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      const lines = doc.splitTextToSize(pdfText(feature), columnWidth - 8).slice(0, 2)
      rowLines = Math.max(rowLines, lines.length)
      doc.setFillColor(...ORANGE)
      doc.circle(x + 2, y - 1.1, 1.5, 'F')
      text(doc, lines, x + 6.5, y, { size: 9, color: [51, 65, 85] })
    })
    y += rowLines * 4 + 4
  }
}

// Extra product photos in framed tiles, four per row. Returns the y below them.
const addGallery = (doc, photos, top, pageWidth) => {
  const gap = 3
  const width = (pageWidth - MARGIN * 2 - gap * 3) / 4
  const height = 26
  photos.forEach((photo, i) => {
    const row = Math.floor(i / 4)
    const inRow = Math.min(4, photos.length - row * 4)
    const left = (pageWidth - (inRow * width + (inRow - 1) * gap)) / 2
    const x = left + (i % 4) * (width + gap)
    const y = top + row * (height + gap)
    fitPhoto(doc, photo, x + 1.5, y + 1.5, width - 3, height - 3)
    doc.setDrawColor(226, 232, 240)
    doc.setLineWidth(0.3)
    doc.roundedRect(x, y, width, height, 2, 2, 'S')
  })
  return top + Math.ceil(photos.length / 4) * (height + gap)
}

// Faint logo across the middle of the current page.
const addWatermark = (doc, logo) => {
  const width = 165
  const height = width / LOGO_RATIO
  const x = (doc.internal.pageSize.getWidth() - width) / 2
  const y = (doc.internal.pageSize.getHeight() - height) / 2
  doc.saveGraphicsState()
  doc.setGState(new doc.GState({ opacity: 0.08 }))
  doc.addImage(logo, 'PNG', x, y, width, height, 'logo')
  doc.restoreGraphicsState()
}

const addFooter = (doc, pageWidth, pageHeight, page, pages) => {
  const top = pageHeight - FOOTER_HEIGHT
  box(doc, 0, top, pageWidth, FOOTER_HEIGHT, NAVY)
  box(doc, 0, top, pageWidth, 1.2, ORANGE)
  text(doc, 'CloudNet Softwares Co., Ltd.  |  South Pattaya, Thailand', MARGIN, top + 7.5, { size: 9, color: WHITE, bold: true })
  text(doc, 'Tel +66-948712350   |   info@cloudnetsoftwares.com   |   www.cloudnetsoftwares.com', MARGIN, top + 12.8, { size: 8, color: [203, 213, 225] })
  text(doc, `${page} / ${pages}`, pageWidth - MARGIN, top + 10.5, { size: 8.5, color: WHITE, align: 'right' })
}

/**
 * Page 1 is the sales page (hero, offer, what you get). Specification tables and
 * extra photos follow on the next page. With `singlePage`, tables stay on page 1.
 */
async function buildPdf({ badge, title, subtitle, price, priceNote, heroImage, cards = [], cardsTitle, features, gallery = [], tables, offer, singlePage, filename }) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()

  const [logo, hero, cardPhotos, galleryPhotos] = await Promise.all([
    openImage(logoUrl),
    loadPhoto(heroImage),
    Promise.all(cards.map((card) => loadPhoto(card.image))),
    Promise.all(gallery.map(loadPhoto))
  ])

  addHeader(doc, logo, pageWidth)
  let y = addHero(doc, { badge, title, subtitle, price, priceNote }, hero, pageWidth)

  if (offer) {
    addOffer(doc, offer, y + 5, pageWidth)
    y += 20
  }

  if (cards.length) {
    addSectionTitle(doc, cardsTitle, y + 11)
    y = addCards(doc, cards.map((card, i) => ({ ...card, photo: cardPhotos[i] })), y + 18, pageWidth)
  }

  if (!singlePage) {
    addSectionTitle(doc, features ? 'Key Features' : 'Why CloudNet', y + 12)
    if (features) addFeatureList(doc, features, y + 23, pageWidth)
    else addWhyUs(doc, y + 19, pageWidth)

    doc.addPage()
    y = 28
    const photos = galleryPhotos.filter(Boolean)
    if (photos.length) {
      addSectionTitle(doc, 'Product Views', y + 4)
      y = addGallery(doc, photos, y + 10, pageWidth)
    }
    addSectionTitle(doc, 'Specifications', y + 5)
    y += 8
  } else {
    y += 4
  }

  tables.forEach((table) => {
    autoTable(doc, {
      startY: y + 2,
      margin: { top: 30, left: MARGIN, right: MARGIN, bottom: FOOTER_HEIGHT + 4 },
      head: [table.head.length > 1 ? [{ content: pdfText(table.head[0]), colSpan: 2 }] : table.head.map(pdfText)],
      body: table.rows.map((row) => row.map(pdfText)),
      theme: 'striped',
      headStyles: { fillColor: NAVY, textColor: WHITE, fontSize: 9.5 },
      alternateRowStyles: { fillColor: CREAM },
      styles: { fontSize: 8.5, cellPadding: 1.25, textColor: [51, 65, 85] },
      columnStyles: table.head.length > 1 ? { 0: { cellWidth: 52, fontStyle: 'bold', textColor: NAVY } } : {},
      rowPageBreak: 'avoid',
      // Short tables move to the next page whole, so a heading is never left alone.
      pageBreak: table.rows.length <= 10 ? 'avoid' : 'auto'
    })
    y = doc.lastAutoTable.finalY
  })

  const pages = doc.getNumberOfPages()
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page)
    // Page 1 drew its header before the hero; every later page gets one here.
    if (page > 1) addHeader(doc, logo, pageWidth)
    // Drawn last so table backgrounds don't hide it.
    if (logo) addWatermark(doc, logo)
    addFooter(doc, pageWidth, pageHeight, page, pages)
  }

  doc.save(`${filename}.pdf`)
}

const download = (options) =>
  buildPdf(options).catch((error) => {
    console.error('PDF download failed:', error)
    alert('Could not create the PDF. Please try again.')
  })

export const downloadMachinePdf = (machine) =>
  download({
    badge: 'POS Machine',
    title: machine.name,
    subtitle: machine.summary,
    price: priceLabel(machine),
    heroImage: machine.images[0],
    cards: machine.images.slice(1, 5).map((image) => ({ image })),
    cardsTitle: 'Product Views',
    features: machine.highlights,
    gallery: machine.images.slice(5),
    tables: [
      { head: ['Technical Specifications', ''], rows: Object.entries(machine.specifications) },
      { head: ['In the box'], rows: machine.tabContent.configuration.items.map((item) => [item]) }
    ],
    offer: FREE_MONTH_OFFER.replace('with every POS machine or bundle', 'with this machine'),
    filename: `cloudnet-${machine.id}-brochure`
  })

export const downloadPrinterPdf = (printer) =>
  download({
    badge: 'Thermal Printer',
    title: printer.name,
    subtitle: printer.summary,
    price: priceLabel(printer),
    heroImage: printer.images[0],
    cards: printer.images.slice(1, 5).map((image) => ({ image })),
    cardsTitle: 'Product Views',
    features: printer.highlights,
    tables: [{ head: ['Technical Specifications', ''], rows: Object.entries(printer.specifications) }],
    filename: `cloudnet-${printer.id}-brochure`
  })

export const downloadBundlePdf = (bundle) => {
  const items = bundle.items.map((key) => BUNDLE_ITEMS[key])
  return download({
    badge: `Bundle Package ${bundle.number}`,
    title: bundle.name,
    subtitle: 'A complete hardware set for your counter and kitchen, ready to use with NightPulse POS.',
    price: formatTHB(bundle.price),
    heroImage: items[0].image,
    cards: items.map((item) => ({ image: item.image, name: `1 x ${item.name.replace('All-in-one Touch ', '')}` })),
    cardsTitle: "What's in the Package",
    // Other angles of the parts; the main photo of each is already on page 1.
    gallery: items.flatMap((item) => (item.images || []).slice(1)),
    tables: items.map((item) => ({ head: [item.name, ''], rows: Object.entries(item.specs) })),
    offer: FREE_MONTH_OFFER.replace('with every POS machine or bundle', 'with this package'),
    filename: `cloudnet-pos-package-${bundle.number}`
  })
}

export const downloadPlanPdf = (plan) =>
  download({
    badge: 'NightPulse POS Subscription',
    title: `${plan.title} Plan`,
    subtitle: plan.subtitle,
    price: `${formatTHB(plan.price)} / month`,
    priceNote: 'Billed annually',
    singlePage: true,
    tables: [
      { head: ['Plan features'], rows: plan.features.map((item) => [item]) },
      ...(plan.addOns ? [{ head: ['Optional add-ons'], rows: plan.addOns.map((item) => [item]) }] : [])
    ],
    offer: 'Buy a POS machine or bundle and get 1 month of NightPulse free',
    filename: `nightpulse-${plan.id}-plan`
  })
