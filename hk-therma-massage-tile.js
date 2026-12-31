/* Herbruikbaar boekblok Massage & maskers bij Therma.
   Gebruik: <div data-hk-therma-massage-tile></div> en dit script.
   Prijzen en dagen komen uit hk-massage-data.js. */
(function () {
  "use strict";
  var currentScript=document.currentScript;
  var base=currentScript ? currentScript.src : location.href;
  var TEXT={
    nl:{title:"Massage & maskers bij Therma",intro:"Gun jezelf bij Therma nog wat extra ontspanning. Ter plekke kun je genieten van een ontspannende massage of een vulkanisch moddermasker voor je gezicht of je hele lichaam.",massage:"Massage",extras:"Extra's (optioneel)",available:"Beschikbaar:",book:"Boek massage bij Therma"},
    de:{title:"Massage & Masken in Therma",intro:"Gönnen Sie sich in Therma noch etwas mehr Entspannung. Direkt vor Ort können Sie eine entspannende Massage oder eine vulkanische Schlammaske für das Gesicht oder den ganzen Körper genießen.",massage:"Massage",extras:"Extras (optional)",available:"Verfügbar:",book:"Massage in Therma buchen"},
    en:{title:"Massage & masks at Therma",intro:"Treat yourself to a little extra relaxation at Therma. Right here, you can enjoy a relaxing massage or a volcanic mud mask for your face or your whole body.",massage:"Massage",extras:"Extras (optional)",available:"Available:",book:"Book a massage at Therma"},
    it:{title:"Massaggi e maschere a Therma",intro:"Concediti qualche momento di relax in più a Therma. Direttamente sul posto puoi goderti un massaggio rilassante o una maschera di fango vulcanico per il viso o per tutto il corpo.",massage:"Massaggio",extras:"Extra (facoltativi)",available:"Disponibile:",book:"Prenota un massaggio a Therma"},
    tr:{title:"Therma'da masaj ve maskeler",intro:"Therma'da kendinize biraz daha dinlenme zamanı ayırın. Burada rahatlatıcı bir masajın veya yüzünüz ya da tüm vücudunuz için volkanik çamur maskesinin keyfini çıkarabilirsiniz.",massage:"Masaj",extras:"Ek uygulamalar (isteğe bağlı)",available:"Müsait günler:",book:"Therma'da masaj rezervasyonu yap"},
    es:{title:"Masajes y mascarillas en Therma",intro:"Regálate un poco más de relax en Therma. Aquí mismo puedes disfrutar de un masaje relajante o de una mascarilla de barro volcánico para la cara o para todo el cuerpo.",massage:"Masaje",extras:"Extras (opcionales)",available:"Disponible:",book:"Reserva un masaje en Therma"}
  };

  var rules={
    "":"position:relative;z-index:2;box-sizing:border-box;margin:14px 0 24px;padding:14px 15px;background:#fbf3dc;border:1px solid #c2bba9;border-left:5px solid #e6a825;border-radius:18px;color:#1b1b1b;box-shadow:0 2px 6px rgba(0,0,0,.06);text-align:left;font-family:Manrope,\"Segoe UI\",sans-serif;",
    " h2":"font-size:1.2rem;line-height:1.25;margin:0 0 8px;font-weight:800;color:#111;",
    " h3":"font-size:.92rem;line-height:1.3;margin:12px 0 6px;font-weight:800;color:#12393b;",
    " .tmt-intro":"margin:0 0 12px;padding:0;font-size:.94rem;font-weight:500;line-height:1.5;color:#1b1b1b;",
    " .tmt-prices":"box-sizing:border-box;margin:0;padding:1px 11px;background:#fff;border:1px solid #e4d8c4;border-radius:13px;",
    " .tmt-prices > div":"display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0;padding:7px 0;border-bottom:1px solid #eee5d4;font-size:.88rem;line-height:1.35;color:#1b1b1b;",
    " .tmt-prices > div:last-child":"border-bottom:0;",
    " dt":"min-width:0;margin:0;padding:0;font-weight:500;",
    " dd":"margin:0;padding:0;font-weight:800;white-space:nowrap;text-align:right;color:#111;",
    " .tmt-note":"margin:10px 2px 14px;padding:0;font-size:.8rem;font-weight:600;line-height:1.45;color:#514b3e;",
    " .tmt-book":"display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:52px;margin:0;padding:12px 14px;box-sizing:border-box;border-radius:14px;font-family:Manrope,\"Segoe UI\",sans-serif;font-size:1rem;font-weight:800;line-height:1.3;text-align:center;text-decoration:none;background:#14686e;color:#fff;border:1.5px solid #10575c;box-shadow:0 3px 0 #104d50,0 5px 10px rgba(0,0,0,.08);",
    " .tmt-book:active":"transform:translateY(2px);box-shadow:0 1px 0 #104d50;",
    " .tmt-book:focus-visible":"outline:3px solid #12393b;outline-offset:2px;",
    " .tmt-book svg":"width:20px;height:20px;flex:none;"
  };
  var counter=0;
  function el(tag,cls,text){
    var e=document.createElement(tag);
    if(cls)e.className=cls;
    if(text!=null)e.textContent=text;
    return e;
  }
  function init(){
    var store=window.HK_MASSAGE_STORE;
    if(!store)return;
    if(!document.getElementById("tmt-style")){
      var style=el("style");style.id="tmt-style";
      style.textContent=Object.keys(rules).map(function(k){return "body .tmt-tile.tmt-tile"+k+"{"+rules[k]+"}";}).join("\n");
      document.head.appendChild(style);
    }
    var tiles=[];
    document.querySelectorAll("[data-hk-therma-massage-tile]").forEach(function(host){
      if(host.hasAttribute("data-tmt-ready"))return;
      host.setAttribute("data-tmt-ready","");
      var section=el("section","tmt-tile");
      var id="tmt-title-"+(++counter);
      section.setAttribute("aria-labelledby",id);
      var heading=el("h2");heading.id=id;
      section.appendChild(heading);
      host.appendChild(section);
      tiles.push(section);
    });
    if(document.getElementById("tmt-render-bound"))return;
    function render(){
      var l;
      try{l=document.documentElement.lang||localStorage.getItem("hk-lang")||"nl";}catch(e){l="nl";}
      if(!TEXT[l])l="nl";
      var t=TEXT[l],data=store.get();
      var loc=data.locaties.find(function(x){return x.id==="therma";});
      tiles.forEach(function(section){
        section.hidden=!loc;
        if(!loc)return;
        var h=section.querySelector("h2");h.textContent=t.title;
        section.replaceChildren(h);
        section.appendChild(el("p","tmt-intro",t.intro));
        function table(rows,isExtra){
          var dl=el("dl","tmt-prices");
          rows.forEach(function(item){
            var row=el("div");
            var label=isExtra?store.name(item):(store.name(item)?store.treatment(item,true):t.massage+" "+store.duration(item.duur));
            row.appendChild(el("dt",null,label));
            row.appendChild(el("dd",null,store.euro(item.prijs)+(isExtra?" "+store.t("ms_pp"):"")));
            dl.appendChild(row);
          });
          section.appendChild(dl);
        }
        table((data[loc.behandelingen]||[]).filter(function(m){return !m.geenMassage;}),false);
        if(loc.extras&&loc.extras.length){
          section.appendChild(el("h3",null,t.extras));
          table(loc.extras,true);
        }
        var availability=store.availability(loc);
        if(availability){
          var note=el("p","tmt-note");
          note.appendChild(el("strong",null,t.available+" "));
          note.appendChild(document.createTextNode(availability));
          section.appendChild(note);
        }else{
          section.appendChild(el("div","tmt-note"));
        }
        var a=el("a","tmt-book");
        var url=new URL("excursie-massage.html",base);
        url.searchParams.set("loc","therma");
        // Prefer a relative link for pages served from the same directory.
        a.href=(location.pathname.substring(0,location.pathname.lastIndexOf("/")+1)===url.pathname.substring(0,url.pathname.lastIndexOf("/")+1))
          ? "excursie-massage.html?loc=therma" : url.href;
        a.appendChild(el("span",null,t.book));
        var svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
        svg.setAttribute("aria-hidden","true");svg.setAttribute("viewBox","0 0 24 24");
        svg.setAttribute("width","20");svg.setAttribute("height","20");
        var path=document.createElementNS("http://www.w3.org/2000/svg","path");
        path.setAttribute("d","M5 12h14m-6-6 6 6-6 6");
        path.setAttribute("fill","none");path.setAttribute("stroke","currentColor");
        path.setAttribute("stroke-width","2.3");path.setAttribute("stroke-linecap","round");path.setAttribute("stroke-linejoin","round");
        svg.appendChild(path);a.appendChild(svg);section.appendChild(a);
      });
    }
    var marker=document.createElement("meta");marker.id="tmt-render-bound";document.head.appendChild(marker);
    document.addEventListener("hk-lang",render);
    document.addEventListener("hk-massage-data",render);
    new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
    window.addEventListener("pageshow",render);
    render();
  }
  function load(){
    if(window.HK_MASSAGE_STORE){init();return;}
    var sc=document.createElement("script");
    sc.src=new URL("hk-massage-data.js?v=1",base).href;
    sc.onload=init;document.head.appendChild(sc);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",load);
  else load();
})();
