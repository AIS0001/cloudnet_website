/**
 * Published prices, given to the AI assistant so it can quote them.
 * Keep in step with the website: src/data/hardware.js and src/data/nightpulsePlans.js.
 */
const PRICE_LIST = `All prices are in Thai Baht.

POS machines (on /products/pos-machine):
- X1 All-in-One POS Terminal: ฿13,900. 10.95" Android 14 terminal with 80mm auto-cut printer base and NFC.
- A10 15.6" POS Terminal: ฿18,499. Full HD all-in-one touch terminal, Android or Windows.
- GT90EZ Pro Tablet POS: starting from ฿10,650. Android 13 tablet POS with built-in printer, NFC and 4G / WiFi.
- GT81EZ Pro Mobile Terminal POS: starting from ฿7,560. Handheld Android 13 terminal with built-in printer and 4G.

Printers (on /products/printer):
- Cashier Receipt Printer: ฿3,500.
- Kitchen Printer with Beep Sound: ฿4,000.

Bundle packages (on /products/pos-machine), each using the A10 terminal:
- Package 01, POS Terminal: ฿18,499.
- Package 02, POS + Receipt Printer: ฿20,499.
- Package 03, POS + Receipt Printer + Cash Drawer: ฿23,490.
- Package 04, POS with Built-in Printer + Cash Drawer: ฿22,490.
- Package 05, POS + Receipt Printer + Cash Drawer + Kitchen Printer: ฿29,490.
- Package 06, POS + Receipt Printer + Cash Drawer + KDS Kitchen Display Screen: ฿34,490.

NightPulse POS software subscription, per month, billed annually (on /products/nightpulse):
- Basic ฿600: 1 user and 1 manager account, up to 20 tables, basic reports, receipts and tax invoices, 24/7 support. Add-ons: extra user account ฿200 per account, kitchen printer ฿200 per month.
- Premium ฿1,100 (most popular): everything in Basic plus advanced, sales and profit reports, real-time stock control, Excel / PDF export, up to 50 tables, split / merge tables.
- Enterprise ฿1,500: everything in Premium plus unlimited users, tables and data uploads, license for 1 store, Kitchen Display System for orders.

Offer: 1 month free NightPulse POS subscription with every POS machine or bundle.

How to order: press the Order button next to the machine, package or printer on its page.`;

module.exports = { PRICE_LIST };
