// ============================================================
// Galaxy Lawyer — shared behaviour
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Mobile nav toggle ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const header = document.querySelector('.site-header');
  if (toggle && header) {
    toggle.addEventListener('click', () => header.classList.toggle('open'));
  }

  /* ---------- Practice-area filter pills (Lawyers page) ---------- */
  const pills = document.querySelectorAll('.pill[data-filter]');
  const lawyerCards = document.querySelectorAll('[data-practice]');
  if (pills.length && lawyerCards.length) {
    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        pills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const filter = pill.dataset.filter;
        lawyerCards.forEach(card => {
          const match = filter === 'all' || card.dataset.practice === filter;
          card.style.display = match ? '' : 'none';
        });
      });
    });
  }

  /* ---------- Article category filter ---------- */
  const artPills = document.querySelectorAll('.pill[data-artfilter]');
  const artItems = document.querySelectorAll('[data-artcat]');
  if (artPills.length && artItems.length) {
    artPills.forEach(pill => {
      pill.addEventListener('click', () => {
        artPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const filter = pill.dataset.artfilter;
        artItems.forEach(item => {
          const match = filter === 'all' || item.dataset.artcat === filter;
          item.style.display = match ? '' : 'none';
        });
      });
    });
  }

  /* ---------- Booking flow ---------- */
  const bookingRoot = document.querySelector('.booking-app');
  if (bookingRoot) initBooking(bookingRoot);

  /* ---------- Contact form ---------- */
  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.textContent = 'Message sent ✓';
      btn.disabled = true;
      contactForm.reset();
      setTimeout(() => { btn.textContent = original; btn.disabled = false; }, 2600);
    });
  }
});

/* ============================================================
   Booking flow: service -> lawyer -> date/time -> info -> confirm
   ============================================================ */
function initBooking(root) {
  const state = { service: null, lawyer: null, date: null, time: null, name: '', email: '', phone: '', notes: '' };
  let current = 1;
  const totalSteps = 5;

  const steps = root.querySelectorAll('.step');
  const panels = root.querySelectorAll('.booking-step');

  function goTo(n) {
    current = Math.max(1, Math.min(totalSteps, n));
    steps.forEach((s, i) => {
      s.classList.remove('done', 'current');
      if (i + 1 < current) s.classList.add('done');
      if (i + 1 === current) s.classList.add('current');
    });
    panels.forEach(p => p.classList.toggle('active', Number(p.dataset.step) === current));
    if (current === totalSteps) fillSummary();
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  root.querySelectorAll('[data-next]').forEach(btn => btn.addEventListener('click', () => goTo(current + 1)));
  root.querySelectorAll('[data-prev]').forEach(btn => btn.addEventListener('click', () => goTo(current - 1)));

  // Service selection
  root.querySelectorAll('.option-row[data-service]').forEach(row => {
    row.addEventListener('click', () => {
      root.querySelectorAll('.option-row[data-service]').forEach(r => r.classList.remove('selected'));
      row.classList.add('selected');
      row.querySelector('input').checked = true;
      state.service = row.dataset.service;
    });
  });

  // Lawyer selection
  root.querySelectorAll('.option-row[data-lawyer]').forEach(row => {
    row.addEventListener('click', () => {
      root.querySelectorAll('.option-row[data-lawyer]').forEach(r => r.classList.remove('selected'));
      row.classList.add('selected');
      row.querySelector('input').checked = true;
      state.lawyer = row.dataset.lawyer;
    });
  });

  // Calendar (simple static May 2025-style grid, generated for current month)
  const calGrid = root.querySelector('.cal-grid-days');
  const calLabel = root.querySelector('.cal-label');
  if (calGrid) {
    const today = new Date();
    let viewYear = today.getFullYear();
    let viewMonth = today.getMonth();

    function render() {
      calGrid.innerHTML = '';
      const first = new Date(viewYear, viewMonth, 1);
      const startOffset = (first.getDay() + 6) % 7; // Monday-first
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      calLabel.textContent = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

      for (let i = 0; i < startOffset; i++) {
        const empty = document.createElement('div');
        calGrid.appendChild(empty);
      }
      for (let d = 1; d <= daysInMonth; d++) {
        const cell = document.createElement('div');
        cell.className = 'cal-day';
        cell.textContent = d;
        cell.addEventListener('click', () => {
          calGrid.querySelectorAll('.cal-day').forEach(c => c.classList.remove('selected'));
          cell.classList.add('selected');
          state.date = `${d} ${calLabel.textContent}`;
        });
        calGrid.appendChild(cell);
      }
    }
    render();
    root.querySelector('.cal-prev')?.addEventListener('click', () => {
      viewMonth--; if (viewMonth < 0) { viewMonth = 11; viewYear--; } render();
    });
    root.querySelector('.cal-next')?.addEventListener('click', () => {
      viewMonth++; if (viewMonth > 11) { viewMonth = 0; viewYear++; } render();
    });
  }

  // Time slots
  root.querySelectorAll('.time-slot').forEach(slot => {
    slot.addEventListener('click', () => {
      root.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
      slot.classList.add('selected');
      state.time = slot.textContent.trim();
    });
  });

  // Info form
  const infoForm = root.querySelector('#booking-info-form');
  if (infoForm) {
    infoForm.addEventListener('input', () => {
      state.name = infoForm.name.value;
      state.email = infoForm.email.value;
      state.phone = infoForm.phone.value;
      state.notes = infoForm.notes.value;
    });
  }

  function fillSummary() {
    const map = {
      '#sum-service': state.service || '—',
      '#sum-lawyer': state.lawyer || '—',
      '#sum-date': state.date || '—',
      '#sum-time': state.time || '—',
      '#sum-name': state.name || '—',
    };
    Object.entries(map).forEach(([sel, val]) => {
      const el = root.querySelector(sel);
      if (el) el.textContent = val;
    });
  }

  goTo(1);
}
