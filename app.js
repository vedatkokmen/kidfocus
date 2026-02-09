const STORAGE_KEY = 'kidfocus-windows';

const form = document.getElementById('window-form');
const windowList = document.getElementById('window-list');
const shareText = document.getElementById('share-text');
const windowCount = document.getElementById('window-count');
const emptyState = document.getElementById('empty-state');
const copyBtn = document.getElementById('copy-summary');
const clearBtn = document.getElementById('clear-btn');
const clock = document.getElementById('clock');

let windows = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

const formatTime = (value) => {
  try {
    return new Date(value).toLocaleString(undefined, {
      weekday: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return value;
  }
};

const buildSummary = (list) => {
  if (!list.length) {
    return 'KidFocus: no windows scheduled yet.';
  }
  const lines = ['KidFocus summary:'];
  list.forEach((slot, index) => {
    const typeLabel = slot.type === 'focus' ? 'Focus' : 'Coverage';
    lines.push(
      `${index + 1}. ${typeLabel} window ${formatTime(slot.start)} → ${new Date(slot.end).toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
      })} (${slot.who || 'n/a'})`,
    );
    if (slot.note) {
      lines.push(`   • ${slot.note}`);
    }
  });
  lines.push('Share this summary with your partner, nanny, or team so everyone knows when you can take meetings.');
  return lines.join('\n');
};

const render = () => {
  windows.sort((a, b) => new Date(a.start) - new Date(b.start));
  windowList.innerHTML = '';

  if (!windows.length) {
    emptyState.classList.remove('hidden');
    windowCount.textContent = '0 windows';
  } else {
    emptyState.classList.add('hidden');
    windowCount.textContent = `${windows.length} window${windows.length > 1 ? 's' : ''}`;
    windows.forEach((slot) => {
      const wrapper = document.createElement('div');
      const typeColor = slot.type === 'focus' ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-amber-500/40 bg-amber-500/10';
      wrapper.className = `rounded-2xl border p-3 shadow-sm shadow-slate-900/60 ${typeColor}`;
      const startLabel = new Date(slot.start).toLocaleString(undefined, { hour: 'numeric', minute: '2-digit' });
      const endLabel = new Date(slot.end).toLocaleString(undefined, { hour: 'numeric', minute: '2-digit' });
      wrapper.innerHTML = `
        <div class="flex items-center justify-between text-sm text-slate-300">
          <span>${slot.type === 'focus' ? 'Focus window' : 'Coverage bump'}</span>
          <button data-id="${slot.id}" class="text-xs font-semibold text-slate-200 underline decoration-slate-500 underline-offset-2">Remove</button>
        </div>
        <div class="mt-1 text-base text-white">
          ${startLabel} — ${endLabel}
        </div>
        <div class="mt-1 text-sm text-slate-400">${slot.who ? `Cover: ${slot.who}` : 'No cover note'}</div>
        ${slot.note ? `<p class="mt-2 text-sm text-slate-200">${slot.note}</p>` : ''}
      `;
      windowList.appendChild(wrapper);
    });
  }

  shareText.value = buildSummary(windows);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(windows));
};

const tick = () => {
  const now = new Date();
  clock.textContent = now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', second: '2-digit' });
};

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const start = data.get('start');
  const end = data.get('end');
  const type = data.get('type');
  const who = data.get('who')?.trim();
  const note = data.get('note')?.trim();

  if (!start || !end) {
    return;
  }

  if (new Date(start) >= new Date(end)) {
    alert('End time must be after start time.');
    return;
  }

  windows.push({
    id: crypto.randomUUID(),
    start,
    end,
    type,
    who,
    note,
  });

  form.reset();
  render();
});

windowList?.addEventListener('click', (event) => {
  if (!(event.target instanceof HTMLElement)) return;
  const id = event.target.dataset.id;
  if (!id) return;
  windows = windows.filter((slot) => slot.id !== id);
  render();
});

copyBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(shareText.value);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => (copyBtn.textContent = 'Copy summary'), 1400);
  } catch {
    copyBtn.textContent = 'Clipboard blocked';
  }
});

clearBtn?.addEventListener('click', () => {
  if (!confirm('Remove all windows?')) return;
  windows = [];
  render();
});

tick();
setInterval(tick, 1000);
render();
