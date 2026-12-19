(function(){
  var f = document.getElementById('partner-form'); if (!f) return;
  f.addEventListener('submit', function(e){
    e.preventDefault();
    var btn = f.querySelector('button[type=submit]'), msg = document.getElementById('partner-form-msg'), t = btn.textContent;
    btn.disabled = true; btn.textContent = 'Sending…'; msg.textContent = '';
    fetch('https://dpmt-dpmt.vercel.app/api/forms/cmrig6z6z0004kioxjh3102r3/submit', { method:'POST', body:new FormData(f), headers:{Accept:'application/json'} })
      .then(function(r){ if(!r.ok) throw 0; if(window.dpTrack) dpTrack('generate_lead', { form_name: 'partner_solution' }); msg.style.color='#67E8F9'; msg.textContent="Thanks — we'll be in touch within a few business days."; f.reset(); btn.textContent=t; btn.disabled=false; })
      .catch(function(){ msg.style.color='#F87171'; msg.textContent='Something went wrong — please try again.'; btn.textContent=t; btn.disabled=false; });
  });
})();
