// contact: opens the visitor's email app with their message filled in
(() => {
  const TO = 'hello@fourthandbroadway.com';
  const get = (id) => document.getElementById(id).value.trim();
  const note = document.getElementById('note');
  document.getElementById('send').addEventListener('click', () => {
    note.hidden = false;
    if (!get('msg')) { note.textContent = 'write us a line first.'; document.getElementById('msg').focus(); return; }
    const body = [get('msg'), '', get('name'), get('email')].join('\r\n').trim();
    location.href = `mailto:${TO}?subject=${encodeURIComponent('hello from ' + (get('name') || 'your website'))}&body=${encodeURIComponent(body)}`;
    note.textContent = `your email app should now be open with your message. press send there. if nothing opened, write to ${TO}.`;
  });
})();
