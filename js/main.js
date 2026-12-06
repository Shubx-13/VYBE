const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const bag = JSON.parse(localStorage.getItem('vybe-bag') || '[]');
let delivery = localStorage.getItem('vybe-delivery') || 'Delivery';
let formOrder = null;

const dialogs = $$('.close-dialog');
const bagDialog = $('#bagDialog');
const checkoutDialog = $('#checkoutDialog');
const paymentDialog = $('#paymentDialog');
const successDialog = $('#successDialog');

function toast(message) { const el = $('#toast'); el.textContent = message; el.classList.add('show'); window.setTimeout(() => el.classList.remove('show'), 2600); }
function saveBag() { localStorage.setItem('vybe-bag', JSON.stringify(bag)); localStorage.setItem('vybe-delivery', delivery); }
function renderBag() {
  $('#bagCount').textContent = bag.length;
  $('#bagEmpty').hidden = bag.length > 0;
  $('#bagContent').hidden = bag.length === 0;
  $('#bagItems').innerHTML = bag.map((item, index) => `<div class="bag-item"><div><p>${item.name}</p><span>${item.detail || 'complete look request'}</span></div><button class="remove-item" data-index="${index}" type="button">remove</button></div>`).join('');
  $$('.remove-item').forEach(button => button.addEventListener('click', () => { bag.splice(Number(button.dataset.index), 1); saveBag(); renderBag(); }));
  $$('.segmented button').forEach(button => button.classList.toggle('selected', button.dataset.delivery === delivery));
}
function addKit(name, detail = 'complete look request') { bag.push({ name, detail }); saveBag(); renderBag(); toast(`${name} added to your bag`); }
function openDialog(dialog) { if (!dialog.open) dialog.showModal(); }
function closeAllDialogs() { [bagDialog, checkoutDialog, paymentDialog, successDialog].forEach(dialog => { if (dialog.open) dialog.close(); }); }

$('#openBag').addEventListener('click', () => { renderBag(); openDialog(bagDialog); });
$('#storyToBag').addEventListener('click', () => document.querySelector('#discover').scrollIntoView({ behavior: 'smooth' }));
$('#openHow').addEventListener('click', () => document.querySelector('#how-it-works').scrollIntoView({ behavior: 'smooth' }));
$$('.add-kit').forEach(button => button.addEventListener('click', () => addKit(button.dataset.kit)));

$('#quickBuilder').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const occasion = data.get('occasion');
  addKit(`${occasion} Custom Kit`, `${data.get('size')} · ${data.get('mood')}`);
  event.currentTarget.reset();
  window.setTimeout(() => openDialog(bagDialog), 220);
});

$$('.segmented button').forEach(button => button.addEventListener('click', () => { delivery = button.dataset.delivery; saveBag(); renderBag(); }));
$('#beginCheckout').addEventListener('click', () => {
  if (!bag.length) return;
  $('#checkoutSummary').innerHTML = bag.map(item => `<p><b>${item.name}</b><br><small>${item.detail}</small></p>`).join('<hr>');
  bagDialog.close(); openDialog(checkoutDialog);
});

$('#orderForm').addEventListener('submit', event => {
  event.preventDefault();
  formOrder = Object.fromEntries(new FormData(event.currentTarget));
  checkoutDialog.close(); openDialog(paymentDialog);
});

async function sendRequest(request) {
  try {
    const response = await fetch('https://formsubmit.co/ajax/Shubhamsharma.x13@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: `VYBE rental request ${request.id}`,
        name: request.name,
        customer_email: request.email,
        city: request.city,
        delivery: request.delivery,
        payment_selection: request.paymentChoice,
        requested_kits: request.items.map(item => `${item.name} (${item.detail})`).join(', '),
        note: request.note || 'None'
      })
    });
    return response.ok;
  } catch (error) {
    return false;
  }
}
async function completeOrder(paymentChoice) {
  const id = `VYBE-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const request = { id, paymentChoice, delivery, items: [...bag], ...formOrder, created: new Date().toLocaleString('en-IN') };
  localStorage.setItem('vybe-latest-request', JSON.stringify(request));
  const emailBody = [
    `VYBE rental request: ${id}`,
    `Name: ${request.name}`,
    `Customer email: ${request.email}`,
    `City: ${request.city}`,
    `Delivery: ${request.delivery}`,
    `Payment selection: ${paymentChoice}`,
    `Requested kit(s): ${request.items.map(item => `${item.name} (${item.detail})`).join(', ')}`,
    `Note: ${request.note || 'None'}`
  ].join('\n');
  const mailto = `mailto:Shubhamsharma.x13@gmail.com?subject=${encodeURIComponent(`VYBE rental request ${id}`)}&body=${encodeURIComponent(emailBody)}`;
  $('#successText').textContent = paymentChoice === '₹1 payment selected' ? 'Your request is confirmed. We will shape the next step around your moment.' : 'Your request is confirmed. You can still return to explore more looks.';
  $('#requestId').textContent = `request ID · ${id}`;
  $('#emailFallback').href = mailto;
  paymentDialog.close(); openDialog(successDialog);
  bag.length = 0; saveBag(); renderBag();
  const delivered = await sendRequest(request);
  if (!delivered) $('#successText').textContent += ' If email delivery is unavailable, use the email fallback below.';
}
$('#paidButton').addEventListener('click', () => completeOrder('₹1 payment selected'));
$('#skipPayment').addEventListener('click', () => completeOrder('continued without payment'));

dialogs.forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
$$('dialog').forEach(dialog => dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); }));
window.addEventListener('scroll', () => $('.site-header').classList.toggle('scrolled', window.scrollY > 10), { passive: true });
renderBag();
