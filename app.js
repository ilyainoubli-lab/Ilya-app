const sb=window.supabase.createClient(ILYA_CONFIG.SUPABASE_URL,ILYA_CONFIG.SUPABASE_ANON_KEY);
const $=id=>document.getElementById(id), app=$("app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const joinId=new URLSearchParams(location.search).get("join");
const CATS=["Onglerie","Coiffure femmes","Barber / Coiffure hommes","Lavage auto","Autre"];
const ART={barber:"#f2b631",femme:"#b83264",ongles:"#e5197e",auto:"#0b53c4"};
const BY_CAT={"Barber / Coiffure hommes":"barber","Coiffure femmes":"femme","Onglerie":"ongles","Lavage auto":"auto"};
const banner=s=>ART[s.template]?'<div class="banner"></div>':"";
const THEMES={barber:"Barber (hommes)",femme:"Coiffure femmes",ongles:"Onglerie",auto:"Lavage auto",noir:"Noir élégant",ivoire:"Ivoire doux",vif:"Couleur vive"};
let user=null,profile=null,mode=joinId?"signup":"login";
const HOME=`<section class="hero"><div><p class="eyebrow">UNE SEULE PLATEFORME · TOUS LES COMMERCES</p><h1>La fidélité devient<br><em>une expérience.</em></h1><p class="lead">Onglerie, coiffure femmes, barber et lavage auto. Chaque commerce garde son identité, ses clients et sa carte de fidélité.</p><div class="actions"><button class="primary" id="goSignup">Créer un compte</button><button class="secondary" id="goLogin">Se connecter</button></div><p class="fine">30 jours d’essai gratuit pour chaque nouveau commerce.</p></div><div class="heroCard"><div class="cardhead"><span>ILYA MEMBER</span><span class="chip">DIGITAL</span></div><div class="samplelogo">✦</div><h2>Votre fidélité,<br>vos avantages.</h2><div class="cardfoot"><span>LOYALTY CARD</span><span>•••• 2048</span></div></div></section>`;
const FEATURES=`<section class="featuregrid"><article><span class="icon">▦</span><h3>QR unique par commerce</h3><p>Le client scanne le QR du lieu et rejoint sa carte de fidélité.</p></article><article><span class="icon">✦</span><h3>Identité personnalisée</h3><p>Logo, couleurs et récompenses configurés par chaque commerce.</p></article><article><span class="icon">↗</span><h3>Retour des clients</h3><p>Historique des visites, offres et rappels ciblés avec consentement.</p></article></section>`;
function toast(t){$("toast").textContent=t;$("toast").style.display="block";clearTimeout(toast.t);toast.t=setTimeout(()=>$("toast").style.display="none",4000)}
const options=(list,sel)=>list.map(([v,l])=>`<option value="${esc(v)}"${v===sel?" selected":""}>${esc(l)}</option>`).join("");
function theme(s){const r=document.body.style;document.body.className=s?"t-"+s.template:"";const c=s?.brand_color!=="#d6b477"&&/^#[0-9a-f]{6}$/i.test(s?.brand_color)?s.brand_color:null;
 if(!c){r.removeProperty("--acc");r.removeProperty("--on");return}
 const [R,G,B]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));r.setProperty("--acc",c);r.setProperty("--on",R*.3+G*.59+B*.11>150?"#1d1730":"#fff")}
const logo=s=>s.logo_url?`<img class="shoplogo" src="${esc(s.logo_url)}" alt="">`:"";
function stamps(points,s){const n=s.reward_threshold;return `<div class="stamps">${Array.from({length:n},(_,i)=>i<points?'<span class="stamp on"><i>✓</i></span>':i===n-1?'<span class="stamp gift"><i>🎁</i></span>':`<span class="stamp"><i>${i+1}</i></span>`).join("")}</div><p>${points>=n?"🎉 Cadeau disponible : <b>"+esc(s.reward_title)+"</b>. Montrez cette carte au commerce.":`Encore ${n-points} visite(s) pour : <b>${esc(s.reward_title)}</b>`}</p>`}
const cardBox=(s,points)=>`<section class="box">${logo(s)}<h2>${esc(s.name)}</h2>${stamps(points,s)}</section>`;

function authForm(shop){
 const signup=mode==="signup";
 return `<form class="box" id="auth"><h2>${signup?(shop?"Créez votre carte":"Créez votre espace commerce"):"Connexion"}</h2>
 ${signup?`<label>Nom complet<input id="name" required autocomplete="name"></label>`:""}
 ${signup&&!shop?`<label>Nom du commerce<input id="shopName" required></label><label>Secteur<select id="cat">${options(CATS.map(c=>[c,c]))}</select></label>`:""}
 <label>Email<input id="email" type="email" required autocomplete="email"></label>
 <label>Mot de passe<input id="pass" type="password" required minlength="8" autocomplete="${signup?"new-password":"current-password"}"></label>
 <button class="main">${signup?(shop?"Obtenir ma carte":"Commencer le mois gratuit"):"Se connecter"}</button>
 <button type="button" id="switch">${signup?"J’ai déjà un compte":"Créer un compte"}</button></form>`}
function bindAuth(){
 $("switch").onclick=()=>{mode=mode==="signup"?"login":"signup";render()};
 $("auth").onsubmit=async e=>{e.preventDefault();const email=$("email").value,password=$("pass").value;
  if(mode==="login"){const {error}=await sb.auth.signInWithPassword({email,password});if(error)return toast(error.message);return render()}
  const data={full_name:$("name").value.trim(),account_type:joinId?"customer":"shop",shop_name:$("shopName")?.value.trim(),shop_category:$("cat")?.value};
  const r=await sb.auth.signUp({email,password,options:{emailRedirectTo:location.href.split("#")[0],data}});
  if(r.error)return toast(r.error.message);
  if(r.data.session)return render();
  app.innerHTML='<section class="box"><h2>Vérifiez votre email</h2><p>Ouvrez le lien reçu pour activer votre compte (pensez aux spams).</p></section>'}}

async function render(){
 app.className="";
 const {data:{session}}=await sb.auth.getSession();user=session?.user||null;$("out").hidden=!user;profile=null;
 if(user)({data:profile}=await sb.from("profiles").select("*").eq("id",user.id).maybeSingle());
 if(joinId){app.className="page";return shopPage()}
 theme(null);
 if(!user){app.innerHTML=HOME+`<div id="authZone"></div>`+FEATURES;
  const open=m=>{mode=m;$("authZone").innerHTML=authForm(null);bindAuth();$("switch").onclick=()=>open(mode==="signup"?"login":"signup");$("authZone").scrollIntoView({behavior:"smooth"})};
  $("goSignup").onclick=()=>open("signup");$("goLogin").onclick=()=>open("login");return}
 if(profile?.role==="platform_admin")return admin();
 if(profile?.role==="shop_owner")return dashboard();
 return myCards()}

async function shopPage(){
 const {data:s}=await sb.from("shops").select("*").eq("id",joinId).eq("status","active").maybeSingle();
 if(!s){app.innerHTML='<section class="box"><h2>Commerce introuvable</h2><p>Demandez un nouveau QR code au commerce.</p></section>';return}
 theme(s);const head=`<div class="hero">${banner(s)}${logo(s)}<h1>${esc(s.name)}</h1><p class="muted">${esc(s.category)}</p></div>`;
 if(!user){app.innerHTML=head+`<section class="box">${stamps(0,s)}</section>`+authForm(s);return bindAuth()}
 if(profile?.role!=="customer"){app.innerHTML=head+`<section class="box"><p class="muted">Aperçu : voici la carte vue par vos clients.</p>${stamps(0,s)}</section>`;return}
 const {error}=await sb.from("loyalty_cards").upsert({shop_id:s.id,customer_id:user.id},{onConflict:"shop_id,customer_id",ignoreDuplicates:true});
 if(error)toast(error.message);
 const {data:c}=await sb.from("loyalty_cards").select("points").eq("shop_id",s.id).eq("customer_id",user.id).maybeSingle();
 app.innerHTML=head+`<section class="box">${stamps(c?.points||0,s)}</section><button id="refresh">Actualiser</button>`;$("refresh").onclick=render}

async function myCards(){
 const {data}=await sb.from("loyalty_cards").select("points,shops(*)").eq("customer_id",user.id);
 app.innerHTML="<h2>Mes cartes</h2>"+((data||[]).filter(c=>c.shops).map(c=>cardBox(c.shops,c.points)).join("")||'<p>Scannez le QR code d’un commerce pour obtenir votre première carte.</p>')}

async function dashboard(){
 theme(null);
 const {data:list,error}=await sb.from("shops").select("*").eq("owner_id",user.id).limit(1);
 if(error)return toast(error.message);
 const s=list[0];
 if(!s){const m=user.user_metadata||{};
  app.innerHTML=`<form class="box" id="new"><h2>Créer votre commerce</h2><label>Nom<input id="n" required value="${esc(m.shop_name)}"></label><label>Secteur<select id="c">${options(CATS.map(c=>[c,c]),m.shop_category)}</select></label><button class="main">Créer mon commerce</button></form>`;
  $("new").onsubmit=async e=>{e.preventDefault();const {error}=await sb.from("shops").insert({owner_id:user.id,name:$("n").value.trim(),category:$("c").value,template:BY_CAT[$("c").value]||"noir"});if(error)return toast(error.message);render()};return}
 const days=Math.ceil((new Date(s.trial_ends_at)-Date.now())/864e5);
 const state=s.status!=="active"?"Commerce suspendu":s.subscription_status==="active"?"Abonnement actif":s.subscription_status==="trial"&&days>0?`Essai gratuit : ${days} jour(s) restants`:"Abonnement expiré";
 const url=location.origin+location.pathname+"?join="+s.id;
 const {data:cust}=await sb.rpc("shop_customers",{target_shop:s.id});
 app.innerHTML=`<h2>${esc(s.name)}</h2><p class="muted">${state}</p>
 <section class="box"><h3>Votre QR code</h3><div id="qr"></div><button id="copy">Copier le lien</button> <a href="${esc(url)}" target="_blank"><button>Voir ma page</button></a></section>
 <section class="box"><h3>Clients (${cust?.length||0})</h3>${(cust||[]).map(c=>`<div class="cust row"><span><b>${esc(c.full_name||"Client")}</b><br><span class="muted">${c.points}/${s.reward_threshold} · ${c.visits} visite(s)</span></span><span><button class="main" data-add="${c.card_id}">+1 visite</button> ${c.points>=s.reward_threshold?`<button data-gift="${c.card_id}">Offrir le cadeau</button>`:""}</span></div>`).join("")||'<p class="muted">Affichez votre QR en caisse pour accueillir vos premiers clients.</p>'}</section>
 <form class="box" id="brand"><h3>Mon design</h3><label>Modèle de page<select id="tpl">${options(Object.entries(THEMES),s.template)}</select></label><label>Couleur<input type="color" id="color" value="${esc(s.brand_color!=="#d6b477"?s.brand_color:ART[s.template]||s.brand_color)}"></label><label>Logo (PNG, JPG ou WebP, 1 Mo max)<input type="file" id="file" accept="image/png,image/jpeg,image/webp"></label><label>Visites pour obtenir le cadeau<input type="number" id="need" min="2" max="30" value="${s.reward_threshold}" required></label><label>Cadeau<input id="gift" maxlength="60" value="${esc(s.reward_title)}" required></label><p class="muted">Aperçu (avant enregistrement)</p><div id="pv"></div><button class="main">Enregistrer</button></form>`;
 if(window.QRCode)new QRCode($("qr"),{text:url,width:200,height:200});
 $("copy").onclick=()=>navigator.clipboard.writeText(url).then(()=>toast("Lien copié"));
 const act=(sel,fn,msg)=>app.querySelectorAll(sel).forEach(b=>b.onclick=async()=>{b.disabled=true;const {error}=await sb.rpc(fn,{card_id:b.dataset.add||b.dataset.gift});if(error){b.disabled=false;return toast(error.message)}toast(msg);dashboard()});
 act("[data-add]","add_visit","Visite ajoutée");act("[data-gift]","redeem_reward","Cadeau offert");
 const preview=()=>{const v={...s,template:$("tpl").value,brand_color:$("color").value};theme(v);$("pv").innerHTML=banner(v)+stamps(3,v)};
 $("tpl").onchange=()=>{$("color").value=ART[$("tpl").value]||"#d6b477";preview()};$("color").oninput=preview;
 $("brand").onsubmit=async e=>{e.preventDefault();const v={template:$("tpl").value,brand_color:$("color").value===ART[$("tpl").value]?"#d6b477":$("color").value,reward_threshold:+$("need").value,reward_title:$("gift").value.trim()};
  const f=$("file").files[0];
  if(f){const path=`${s.id}/${Date.now()}`;const up=await sb.storage.from("logos").upload(path,f,{contentType:f.type});if(up.error)return toast(up.error.message);v.logo_url=sb.storage.from("logos").getPublicUrl(path).data.publicUrl}
  const {data,error}=await sb.from("shops").update(v).eq("id",s.id).select("id");
  if(error||!data.length)return toast(error?.message||"Modification refusée : abonnement expiré");toast("Design enregistré");dashboard()}}

async function admin(){
 const {data,error}=await sb.from("shops").select("*").order("created_at",{ascending:false});
 if(error)return toast(error.message);
 app.innerHTML=`<h2>Tous les commerces (${data.length})</h2>`+(data.map(s=>`<section class="box"><h3>${esc(s.name)}</h3><p class="muted">${esc(s.category)}<br>Statut : ${s.status} · Abonnement : ${s.subscription_status}<br>Fin d’essai : ${new Date(s.trial_ends_at).toLocaleDateString("fr-FR")}</p><button data-f="admin_set_shop_status" data-v="${s.status==="active"?"suspended":"active"}" data-id="${s.id}">${s.status==="active"?"Suspendre":"Réactiver"}</button> <button class="main" data-f="admin_set_subscription" data-v="${s.subscription_status==="active"?"expired":"active"}" data-id="${s.id}">${s.subscription_status==="active"?"Arrêter l’abonnement":"Activer l’abonnement"}</button> <a href="?join=${s.id}" target="_blank"><button>Voir la page</button></a></section>`).join("")||"<p>Aucun commerce inscrit pour le moment.</p>");
 app.querySelectorAll("[data-f]").forEach(b=>b.onclick=async()=>{const {error}=await sb.rpc(b.dataset.f,{target_shop:b.dataset.id,new_status:b.dataset.v});if(error)return toast(error.message);admin()})}

$("out").onclick=async()=>{await sb.auth.signOut();mode=joinId?"signup":"login";render()};
render().catch(e=>{console.error(e);app.textContent="Connexion impossible. Rechargez la page."});
