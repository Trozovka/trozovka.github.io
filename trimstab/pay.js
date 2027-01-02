// Buying Pro, for TrimStab, PassPlan, the Carmen programs and Seafarer CV. Payment is by PayPal: a PayPal
// balance, or a debit or credit card without a PayPal account. PayPal confirms
// the payment and the amount to our licence server before any key is made
// (the browser is never trusted). Prices here must match the licence server.
const CFG = {
  paypalClientId: 'BAA2vqLjKkYWS-As20w1n4J_qvd5lCbVonIr1-h8AyQQGoKylTT00mpv5pFDHJvMq_wMRXTxB-8pMPhJiw', // set when the PayPal business account is ready
  currency: 'USD',
  items: {
    loadbook: { value: '29.00', name: 'TrimStab Pro (one payment, free updates)' },
    navbook: { value: '24.00', name: 'PassPlan Pro (one payment, free updates)' },
    bundle: { value: '39.00', name: 'TrimStab Pro + PassPlan Pro (one payment, free updates)' },
    carmenpdf: { value: '12.00', name: 'Carmen PDF Pro (one payment, free updates)' },
    carmenresizer: { value: '12.00', name: 'Carmen Resizer Pro (one payment, free updates)' },
    carmen: { value: '20.00', name: 'Carmen PDF Pro + Carmen Resizer Pro (one payment, free updates)' },
    carmensign: { value: '5.00', name: 'Carmen Sign Pro for Windows (one payment, free updates)' },
    seafarercv: { value: '8.00', name: 'Seafarer CV Pro (one payment, free updates)' },
    portdocs: { value: '19.00', name: 'PortDocs Pro (one payment, free updates)' },
    bundle3: { value: '55.00', name: 'TrimStab Pro + PassPlan Pro + PortDocs Pro (one payment, free updates)' },
  },
};
const thanks = new URL('thanks.html', document.currentScript.src).href;
const boxes = document.querySelectorAll('.paypal[data-item]');
const say = (text) => document.querySelectorAll('.paynote').forEach((n) => { n.textContent = text; });

// With no client id the page itself says that Pro is not on sale yet.
if (CFG.paypalClientId) {
  const s = document.createElement('script');
  s.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(CFG.paypalClientId)}&currency=${CFG.currency}&intent=capture`;
  s.onload = () => boxes.forEach((box) => {
    const id = box.dataset.item, item = CFG.items[id];
    if (!item) return;
    window.paypal.Buttons({
      style: { layout: 'vertical', shape: 'rect', label: 'pay' },
      createOrder: (data, actions) => actions.order.create({
        purchase_units: [{ description: item.name, custom_id: id, amount: { currency_code: CFG.currency, value: item.value } }],
        application_context: { shipping_preference: 'NO_SHIPPING' },
      }),
      onApprove: async (data, actions) => {
        const order = await actions.order.capture();
        const email = order?.payer?.email_address || '';
        // The buyer's email is handed over inside the browser, never in the web address.
        try { sessionStorage.setItem('payEmail', email); } catch (e) { /* the key page then asks for it */ }
        location.href = `${thanks}?ref=${encodeURIComponent(data.orderID)}`;
      },
      onError: () => say('PayPal could not finish the payment. Nothing was charged. Please try again.'),
    }).render(box);
  });
  document.head.appendChild(s);
}
