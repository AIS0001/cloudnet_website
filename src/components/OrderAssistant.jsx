// Clario order window. Sending an order saves it as a lead in the admin panel and
// opens the customer's own WhatsApp (or email) app with the order written out.
import { useEffect, useState } from 'react'
import { Mail, MessageCircle, X } from 'lucide-react'
import OrderCard from './OrderCard'
import { registerOrderForm } from '../lib/orderChat'
import { sendLead } from '../lib/webApi'

const WHATSAPP = '66948712350'
const EMAIL = 'info@cloudnetsoftwares.com'
const input = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500'
const EMPTY = { name: '', phone: '', address: '', quantity: '1', note: '' }

const OrderAssistant = () => {
  const [order, setOrder] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [sent, setSent] = useState(false)

  useEffect(() => registerOrderForm((next) => { setOrder(next); setSent(false) }), [])

  if (!order) return null

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const message = () => [
    'I would like to order:',
    `${order.title} - ${order.price}`,
    `Includes: ${order.items.join(', ')}`,
    order.offer,
    '',
    `Quantity: ${form.quantity}`,
    `Name: ${form.name}`,
    `Phone: ${form.phone}`,
    form.address && `Delivery address: ${form.address}`,
    form.note && `Note: ${form.note}`
  ].filter((line) => line !== undefined && line !== false).join('\n')

  const send = (channel) => (e) => {
    // Show the browser's "please fill in this field" hints first.
    if (!e.currentTarget.form.reportValidity()) return
    sendLead({ name: form.name, phone: form.phone, message: message(), topic: `Order: ${order.title}`, product: `${order.title} - ${order.price} x ${form.quantity}` })
    setSent(true)
    if (channel === 'whatsapp') {
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message())}`, '_blank', 'noopener')
    } else {
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Order: ${order.title}`)}&body=${encodeURIComponent(message())}`
    }
  }

  return (
    <div
      role="dialog"
      aria-label="Clario Assistant"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-[80] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
      style={{ maxHeight: 'calc(100vh - 6rem)' }}
    >
      <div className="bg-gray-900 text-white px-4 py-3 flex items-center justify-between">
        <div>
          <div className="font-semibold">Clario Assistant</div>
          <div className="text-xs text-gray-300">Place your order</div>
        </div>
        <button type="button" onClick={() => setOrder(null)} aria-label="Close chat" className="p-1 hover:text-orange-400">
          <X size={20} />
        </button>
      </div>

      <form onSubmit={(e) => e.preventDefault()} className="p-4 space-y-3 overflow-y-auto">
        <OrderCard order={order} />
        <p className="text-sm text-gray-600">Tell us where to reach you and we will confirm your order.</p>
        <input className={input} placeholder="Your name" aria-label="Your name" required value={form.name} onChange={set('name')} />
        <div className="flex gap-2">
          <input className={input} placeholder="Phone / WhatsApp" aria-label="Phone / WhatsApp" type="tel" required value={form.phone} onChange={set('phone')} />
          <input className={`${input} !w-20`} aria-label="Quantity" title="Quantity" type="number" min="1" required value={form.quantity} onChange={set('quantity')} />
        </div>
        <input className={input} placeholder="Delivery address (optional)" aria-label="Delivery address" value={form.address} onChange={set('address')} />
        <textarea className={`${input} resize-none`} rows="2" placeholder="Any other details (optional)" aria-label="Other details" value={form.note} onChange={set('note')} />
        <button type="button" onClick={send('whatsapp')} className="w-full inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-lg py-2.5 font-semibold">
          <MessageCircle size={18} />
          Send order on WhatsApp
        </button>
        <button type="button" onClick={send('email')} className="w-full inline-flex items-center justify-center gap-2 border-2 border-gray-200 hover:border-orange-500 text-gray-800 rounded-lg py-2 text-sm font-semibold">
          <Mail size={16} />
          Send by email instead
        </button>
        {sent && (
          <p role="status" className="text-sm text-green-700 text-center">
            Thank you! Press send in the app that opened to complete your order.
          </p>
        )}
      </form>
    </div>
  )
}

export default OrderAssistant
