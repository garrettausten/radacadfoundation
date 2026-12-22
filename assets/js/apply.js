// Sends the scholarship application to the Google Apps Script set in _config.yml.
const form = document.getElementById('application');
const status = form.querySelector('.status');
const MAX_BYTES = 20 * 1024 * 1024;
const fallback = `Please email your application to ${form.dataset.email} or call (307) 200-8928.`;

const readFile = (file) => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve({ name: file.name, data: r.result.split(',')[1] || '' });
  r.onerror = () => reject(r.error);
  r.readAsDataURL(file);
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  const f = new FormData(form);
  const files = f.getAll('files').filter((x) => x.size);
  if (!files.length) { status.textContent = 'Those files look empty. Please choose them again.'; return; }
  if (files.some((x) => !/\.(pdf|docx?|jpe?g|png)$/i.test(x.name))) {
    status.textContent = 'We can only take PDFs, Word documents, and JPG or PNG photos.'; return;
  }
  if (files.reduce((n, x) => n + x.size, 0) > MAX_BYTES) {
    status.textContent = `Your files are over 20 MB in total. ${fallback}`; return;
  }
  if (!form.dataset.endpoint) { status.textContent = `This form isn't turned on yet, so nothing was sent. ${fallback}`; return; }

  const btn = form.querySelector('button');
  btn.disabled = true;
  status.textContent = "We're sending your application. Please keep this page open.";
  try {
    const data = Object.fromEntries([...f].filter(([k]) => k !== 'files'));
    data.files = await Promise.all(files.map(readFile));
    const r = await fetch(form.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error);
    form.reset();
    status.textContent = "Thanks! We have your application, and we'll be in touch by email.";
  } catch (err) {
    status.textContent = `Something went wrong, and we may not have your application. ${fallback}`;
  } finally { btn.disabled = false; }
});
