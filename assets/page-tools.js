/* Page tools for Wave 9: copy buttons, local tick-boxes (not saved), trade picker. */
(function(){
  function copyText(text, btn){
    function done(){
      var prev=btn.textContent;
      btn.textContent="Copied";
      setTimeout(function(){ btn.textContent=prev; }, 1500);
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done).catch(function(){ fallback(text, done); });
    }else fallback(text, done);
  }
  function fallback(text, done){
    var ta=document.createElement("textarea");
    ta.value=text;
    ta.setAttribute("readonly","");
    ta.style.position="absolute";
    ta.style.left="-9999px";
    document.body.appendChild(ta);
    ta.select();
    try{ document.execCommand("copy"); done(); }catch(e){}
    document.body.removeChild(ta);
  }

  document.querySelectorAll("[data-copy]").forEach(function(btn){
    btn.addEventListener("click", function(){
      var card=btn.closest(".copy-card") || btn.parentNode;
      var src=card.querySelector(".copy-src");
      var text=(src?src.innerText:"").trim();
      if(text) copyText(text, btn);
    });
  });

  document.querySelectorAll("[data-tick-list]").forEach(function(list){
    var status=list.parentNode.querySelector("[data-tick-status]");
    function paint(){
      var boxes=list.querySelectorAll("input[type=checkbox]");
      var n=0;
      boxes.forEach(function(b){ if(b.checked) n++; });
      if(status) status.textContent=n+" of "+boxes.length+" checked. Nothing is saved.";
    }
    list.addEventListener("change", paint);
    paint();
  });

  var picker=document.querySelector("[data-trade-picker]");
  if(picker){
    var TRADES={
      plumbing:{label:"Plumbing", primary:"Plumber", secondary:["Drainage service","Water softening equipment supplier","Heating contractor (if you service boilers/hydronics)"]},
      hvac:{label:"HVAC", primary:"HVAC contractor", secondary:["Air conditioning contractor","Air conditioning repair service","Furnace repair service","Heating contractor"]},
      electrical:{label:"Electrical", primary:"Electrician", secondary:["Electrical installation service","Lighting contractor","Electric vehicle charging station contractor (if you install EV chargers)"]},
      roofing:{label:"Roofing", primary:"Roofing contractor", secondary:["Gutter cleaning service","Siding contractor","Skylight contractor"]},
      siding:{label:"Siding and exterior", primary:"Siding contractor", secondary:["Roofing contractor","Window installation service","Gutter service"]},
      general:{label:"General contracting", primary:"General contractor", secondary:["Kitchen remodeler","Bathroom remodeler","Deck builder","Custom home builder"]},
      landscaping:{label:"Landscaping", primary:"Landscaper (or Lawn care service)", secondary:["Landscape designer","Paving contractor","Snow removal service"]}
    };
    var out=document.getElementById("trade-out");
    function show(){
      var key=picker.value;
      var t=TRADES[key];
      if(!out) return;
      if(!t){
        out.hidden=true;
        out.innerHTML="";
        return;
      }
      out.hidden=false;
      var lis=t.secondary.map(function(s){ return "<li>"+s+"</li>"; }).join("");
      out.innerHTML="<p><strong>Primary category:</strong> "+t.primary+"</p><p><strong>Secondary categories (2 to 5, only for work you sell):</strong></p><ul class=\"list\">"+lis+"</ul>";
    }
    picker.addEventListener("change", show);
    show();
  }
})();
