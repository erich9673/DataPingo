  document.getElementById('contact-form').addEventListener('submit', function(e) {
    e.preventDefault();
    var form = e.target, btn = form.querySelector('button[type="submit"]'), msg = document.getElementById('contact-form-msg');
    btn.textContent = 'Sending…'; btn.disabled = true;
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
      .then(function(r) { return r.ok ? r : Promise.reject(); })
      .then(function() { if (window.dpTrack) dpTrack('generate_lead', { form_name: 'contact' }); msg.style.color = '#67E8F9'; msg.textContent = 'Message sent! We\'ll get back to you within one business day.'; form.reset(); btn.textContent = 'Send Message'; btn.disabled = false; })
      .catch(function() { msg.style.color = '#F87171'; msg.textContent = 'Something went wrong. Please email contact@datapingo.com directly.'; btn.textContent = 'Send Message'; btn.disabled = false; });
  });
