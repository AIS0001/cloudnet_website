// Lets an "Order" button hand a product to the Clario order window.
let orderForm = null

/** Called by the order window while it is on the page. Returns an unregister function. */
export function registerOrderForm(handler) {
  orderForm = handler
  return () => { if (orderForm === handler) orderForm = null }
}

/**
 * Opens the order window with the order attached: { title, price, items, image, offer }.
 * Returns false if the window is not available.
 */
export function orderViaChat(order) {
  if (!orderForm) return false
  orderForm(order)
  return true
}
