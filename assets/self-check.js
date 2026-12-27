/* ListingSteward inline 12-question ~2-minute self-check.
   Same questions, weights, and top-3 fixes as /grader/. No email capture before the score.
   The form uses id="gf" so assets/sf.js can fire grader_start and grader_complete. */
(function(){
  var Q=[
    ["cat",10,"Set the most specific primary category, then add secondary categories for each service line."],
    ["hours",10,"Fix your hours and add special hours for holidays. Wrong hours send emergency calls to competitors."],
    ["hol",5,"Add special hours before every holiday so you're never shown as closed by mistake."],
    ["svc",8,"List every service you sell, in the words customers search."],
    ["desc",6,"Write a clear 750-character description: services, towns served, years in business, licensing."],
    ["photos",8,"Upload 5+ recent real photos of jobs, trucks, and your team."],
    ["posts",10,"Post weekly: seasonal tips, recent jobs, offers. An active profile looks like an active business."],
    ["reply",12,"Reply to every review, good and bad, within 24 hours. 89% of consumers would choose a business that does (BrightLocal 2025)."],
    ["revs",10,"Ask every happy customer for a review with a direct link. Never buy or fake reviews."],
    ["qa",6,"Answer open questions and add your own top FAQs."],
    ["web",8,"Fix the website link. A dead or old link loses ready-to-buy customers."],
    ["area",7,"Set your service area to the real towns you serve."]
  ];
  var QUESTIONS=[
    ["cat","1. Is your primary category the most specific one for your trade (e.g. \"Plumber\", not \"Contractor\")?"],
    ["hours","2. Are your regular hours correct, including emergency or 24/7 service if you offer it?"],
    ["hol","3. Did you set holiday hours for the last major holiday?"],
    ["svc","4. Are all your services listed (e.g. drain cleaning, water heaters, roof repair)?"],
    ["desc","5. Does your description explain what you do, where, and why to choose you?"],
    ["photos","6. Have you added real job or team photos in the last 3 months?"],
    ["posts","7. Have you published a post on your profile in the last 30 days?"],
    ["reply","8. Have you replied to every review from the last 6 months?"],
    ["revs","9. Do you have at least as many reviews as the top competitor near you?"],
    ["qa","10. Are customer questions on your profile answered?"],
    ["web","11. Does your website link work and go to the right page?"],
    ["area","12. Is your service area set to the towns you actually cover?"]
  ];

  function el(tag, attrs, html){
    var n=document.createElement(tag);
    if(attrs) Object.keys(attrs).forEach(function(k){
      if(k==="className") n.className=attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    if(html!=null) n.innerHTML=html;
    return n;
  }

  function mount(host){
    if(!host || host.getAttribute("data-ready")==="1") return;
    if(document.getElementById("gf") && !host.contains(document.getElementById("gf"))) return;
    host.setAttribute("data-ready","1");
    host.classList.add("self-check");

    var intro=el("p",{className:"micro"}, "A 12-question ~2-minute self-check of your Google listing. No signup. Answers stay in your browser. We record that you started and the score at the end.");
    var form=el("form",{id:"gf", className:"grader", novalidate:""});
    QUESTIONS.forEach(function(pair){
      var fs=el("fieldset",{className:"q"});
      fs.appendChild(el("legend",null, pair[1]));
      var yes=el("label");
      yes.appendChild(el("input",{type:"radio", name:pair[0], value:"1"}));
      yes.appendChild(document.createTextNode(" Yes"));
      var no=el("label");
      no.appendChild(el("input",{type:"radio", name:pair[0], value:"0"}));
      no.appendChild(document.createTextNode(" No / not sure"));
      fs.appendChild(yes);
      fs.appendChild(no);
      form.appendChild(fs);
    });
    var prog=el("p",{id:"gprog", className:"micro", "aria-live":"polite"}, "0 of 12 answered · you can get your score any time");
    var btn=el("button",{className:"btn", type:"submit"}, "Get my score");
    form.appendChild(prog);
    form.appendChild(btn);

    var res=el("div",{id:"res", className:"result", hidden:"", "aria-live":"polite"});
    res.innerHTML='<h2>Your score: <span id="sc" class="grad">0</span>/100</h2><p id="skipnote" class="micro" hidden></p><p id="lv"></p><h3>Your top 3 fixes</h3><ol id="fx"></ol><p class="note">This is a self-check, so the score depends on your answers. No email is required to see the score.</p>';

    host.appendChild(intro);
    host.appendChild(form);
    host.appendChild(res);

    function answeredCount(){
      var f=new FormData(form), n=0;
      Q.forEach(function(row){ if(f.get(row[0])!==null) n++; });
      return n;
    }
    function paintProg(){
      var n=answeredCount();
      prog.textContent=n===0?"0 of 12 answered · you can get your score any time":n+' of 12 answered · unanswered count as "not sure"';
    }
    form.addEventListener("change", paintProg);
    form.addEventListener("submit", function(e){
      e.preventDefault();
      var f=new FormData(form), s=0, m=[], skipped=0;
      Q.forEach(function(row){
        var v=f.get(row[0]);
        if(v===null) skipped++;
        if(v==="1") s+=row[1];
        else m.push([row[1], row[2]]);
      });
      m.sort(function(a,b){ return b[0]-a[0]; });
      res.hidden=false;
      document.getElementById("sc").textContent=String(s);
      document.getElementById("lv").textContent=s>=85?"Strong. Keep it that way.":s>=60?"Decent, but leaving calls on the table.":"At risk. Competitors are likely getting your calls.";
      var note=document.getElementById("skipnote");
      if(skipped){
        note.hidden=false;
        note.textContent="You skipped "+skipped+' questions, so they were counted as "not sure".';
      }else{
        note.hidden=true;
        note.textContent="";
      }
      var ol=document.getElementById("fx");
      ol.innerHTML="";
      (m.length?m.slice(0,3):[[0,"Nothing major. Keep posting weekly and replying within 24 hours."]]).forEach(function(item){
        var li=document.createElement("li");
        li.textContent=item[1];
        ol.appendChild(li);
      });
      res.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
      form.dispatchEvent(new CustomEvent("grader:scored",{detail:{score:s, answered:12-skipped}}));
    });
  }

  function boot(){
    document.querySelectorAll("[data-self-check]").forEach(mount);
  }
  /* Deferred scripts run after parse and before DOMContentLoaded. Mount now so
     assets/sf.js, loaded next, can find #gf and fire grader_start / grader_complete. */
  boot();
})();
