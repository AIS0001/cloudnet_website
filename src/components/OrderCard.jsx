import { Gift, X } from 'lucide-react'

// The product attached to an order, as shown inside the Clario window.
const OrderCard = ({ order, label = 'Your order', onRemove }) => (
  <div className="flex items-start gap-3 rounded-xl border border-orange-300 bg-orange-50 p-3">
    {order.image && (
      <img src={order.image} alt="" className="w-16 h-16 rounded-lg bg-white border border-orange-200 object-contain flex-shrink-0" />
    )}
    <div className="flex-1 min-w-0 text-sm">
      <div className="text-xs font-semibold uppercase text-orange-700">{label}</div>
      <div className="font-semibold text-gray-900 leading-snug">{order.title}</div>
      <div className="font-bold text-orange-600">{order.price}</div>
      <div className="text-xs text-gray-600">{order.items.join(', ')}</div>
      {order.offer && (
        <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-orange-800">
          <Gift size={12} className="flex-shrink-0" />
          {order.offer}
        </div>
      )}
    </div>
    {onRemove && (
      <button type="button" onClick={onRemove} aria-label="Remove order" className="text-gray-500 hover:text-orange-600">
        <X size={16} />
      </button>
    )}
  </div>
)

export default OrderCard
