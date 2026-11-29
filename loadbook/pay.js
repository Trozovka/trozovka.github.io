// Buying Premium. Two ways, both confirmed by the payment company to our
// licence server before any key is made (the browser is never trusted):
//  - PayPal: PayPal balance or a debit/credit card.
//  - PayMongo: GCash, Maya, QR Ph (GoTyme, Maribank, any bank app) or card.
const CFG = {
  licenceServer: 'https://loadbook-licence.vercel.app',
  paypalClientId: '', // set when the PayPal business account is ready
  paymongoReady: false, // set when the PayMongo account is verified
  amount: '2500.00',
  currency: 'PHP',
};

const note = document.getElementById('paynote');
const pmBtn = document.getElementById('paymongo');

if (!CFG.paypalClientId && !CFG.paymongoReady) {
  note.textContent = 'Online payment opens very soon. The free version is ready to download now.';
}

if (CFG.paypalClientId) {
  const s = document.createElement('script');
  s.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(CFG.paypalClientId)}&currency=${CFG.currency}&intent=capture`;
  s.onload = () => {
    window.paypal.Buttons({
      style: { layout: 'vertical', shape: 'rect', label: 'pay' },
      createOrder: (data, actions) => actions.order.create({
        purchase_units: [{ description: 'Loadbook Premium (one payment, free updates)', custom_id: 'loadbook',
          amount: { currency_code: CFG.currency, value: CFG.amount } }],
        application_context: { shipping_preference: 'NO_SHIPPING' },
      }),
      onApprove: async (data, actions) => {
        const order = await actions.order.capture();
        const email = order?.payer?.email_address || '';
        location.href = `thanks.html?src=paypal&ref=${encodeURIComponent(data.orderID)}&email=${encodeURIComponent(email)}`;
      },
      onError: () => { note.textContent = 'PayPal could not finish the payment. Nothing was charged. Try again or use the other button.'; },
    }).render('#paypal-buttons');
  };
  document.head.appendChild(s);
}

if (!CFG.paymongoReady) {
  pmBtn.disabled = true;
} else {
  pmBtn.addEventListener('click', async () => {
    pmBtn.disabled = true;
    pmBtn.textContent = 'Opening the secure payment page...';
    try {
      const r = await fetch(`${CFG.licenceServer}/api/checkout`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ product: 'loadbook' }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.message);
      sessionStorage.setItem('pm_ref', j.id);
      location.href = j.url;
    } catch (e) {
      note.textContent = 'Could not open the payment page. Try again in a minute.';
      pmBtn.disabled = false;
      pmBtn.textContent = 'Pay with GCash, Maya, QR Ph or card';
    }
  });
}
