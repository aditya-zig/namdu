const escape = text => String(text).replace(/[&<>]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[char]);

export function bookingMessages({ farmer, shopper, date, items }) {
  const list = `<ul>${items.map(item => `<li>${escape(item)}</li>`).join('')}</ul>`;
  return `<section class="booking-messages" aria-labelledby="messages-title">
    <h2 id="messages-title">Message previews</h2>
    <p>No messages were sent in this demo.</p>
    <details open><summary>To the shopper · Not sent</summary><p>Hi ${escape(shopper)}, your Namdu pre-booking with ${escape(farmer)} is confirmed. Collect it on ${escape(date)} at the RR Nagar farmers’ market.</p>${list}</details>
    <details><summary>To the farmer · Not sent</summary><p>Hi ${escape(farmer)}, ${escape(shopper)} pre-booked the following for ${escape(date)} pickup at your stall.</p>${list}</details>
  </section>`;
}
