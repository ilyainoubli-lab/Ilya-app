let recovery=location.hash.includes("type=recovery");
const sb=window.supabase.createClient(ILYA_CONFIG.SUPABASE_URL,ILYA_CONFIG.SUPABASE_ANON_KEY);
const $=id=>document.getElementById(id), app=$("app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const joinId=new URLSearchParams(location.search).get("join");
const ART={barber:"#f2b631",femme:"#b83264",ongles:"#e5197e",auto:"#0b53c4"};
const cardId=new URLSearchParams(location.search).get("card");
let TYPES=[];
const banner=s=>ART[s.template]?'<div class="banner"></div>':"";
const THEMES={barber:"Barber (hommes)",femme:"Coiffure femmes",ongles:"Onglerie",auto:"Lavage auto",noir:"Noir élégant",ivoire:"Ivoire doux",vif:"Couleur vive"};
let user=null,profile=null,mode=joinId?"signup":"login";
const typeOptions=sel=>options(TYPES.map(t=>[t.name,t.name]),sel);
const when=d=>d?new Date(d).toLocaleDateString("fr-FR"):"jamais";
const daysLeft=d=>Math.ceil((new Date(d)-Date.now())/864e5);
const subEnd=s=>s.subscription_status==="trial"?s.trial_ends_at:s.subscription_status==="active"?s.subscription_ends_at:null;
const alertLine=s=>{const e=subEnd(s);if(!e)return "";const n=daysLeft(e);return n<=0?'<p class="warn">⚠️ Abonnement expiré</p>':n<=7?`<p class="warn">⚠️ Expire dans ${n} jour(s)</p>`:""};
function qr(el,text){if(window.QRCode)new QRCode(el,{text,width:180,height:180})}
const HOME=`<section class="hero"><div><p class="eyebrow">UNE SEULE PLATEFORME · TOUS LES COMMERCES</p><h1>La fidélité devient<br><em>une expérience.</em></h1><p class="lead">Onglerie, coiffure femmes, barber et lavage auto. Chaque commerce garde son identité, ses clients et sa carte de fidélité.</p><div class="actions"><button class="primary" id="goSignup">Créer un compte</button><button class="secondary" id="goLogin">Se connecter</button></div><p class="fine">30 jours d’essai gratuit pour chaque nouveau commerce.</p></div><div class="heroCard"><div class="cardhead"><span>ILYA MEMBER</span><span class="chip">DIGITAL</span></div><div class="samplelogo">✦</div><h2>Votre fidélité,<br>vos avantages.</h2><div class="cardfoot"><span>LOYALTY CARD</span><span>•••• 2048</span></div></div></section>`;
const FEATURES=`<section class="featuregrid"><article><span class="icon">▦</span><h3>QR unique par commerce</h3><p>Le client scanne le QR du lieu et rejoint sa carte de fidélité.</p></article><article><span class="icon">✦</span><h3>Identité personnalisée</h3><p>Logo, couleurs et récompenses configurés par chaque commerce.</p></article><article><span class="icon">↗</span><h3>Retour des clients</h3><p>Historique des visites, offres et rappels ciblés avec consentement.</p></article></section>`;
function toast(t){$("toast").textContent=t;$("toast").style.display="block";clearTimeout(toast.t);toast.t=setTimeout(()=>$("toast").style.display="none",4000)}
const options=(list,sel)=>list.map(([v,l])=>`<option value="${esc(v)}"${v===sel?" selected":""}>${esc(l)}</option>`).join("");
function theme(s){const r=document.body.style;document.body.className=s?"t-"+s.template:"";const c=s?.brand_color!=="#d6b477"&&/^#[0-9a-f]{6}$/i.test(s?.brand_color)?s.brand_color:null;
 if(!c){r.removeProperty("--acc");r.removeProperty("--on");return}
 const [R,G,B]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));r.setProperty("--acc",c);r.setProperty("--on",R*.3+G*.59+B*.11>150?"#1d1730":"#fff")}
const logo=s=>s.logo_url?`<img class="shoplogo" src="${esc(s.logo_url)}" alt="">`:"";
function stamps(points,s){const n=s.reward_threshold;return `<div class="stamps">${Array.from({length:n},(_,i)=>i<points?'<span class="stamp on"><i>✓</i></span>':i===n-1?'<span class="stamp gift"><i>🎁</i></span>':`<span class="stamp"><i>${i+1}</i></span>`).join("")}</div><p>${points>=n?"🎉 Cadeau disponible : <b>"+esc(s.reward_title)+"</b>. Montrez cette carte au commerce.":`Encore ${n-points} visite(s) pour : <b>${esc(s.reward_title)}</b>`}</p>`}
const cardBox=(s,points,id)=>`<section class="box">${logo(s)}<h2>${esc(s.name)}</h2>${stamps(points,s)}${myQr(id)}</section>`;
const myQr=id=>id?`<p class="muted">Montrez ce code au commerce pour valider votre visite.</p><div class="qr-card" data-card="${esc(id)}"></div>`:"";
const drawCards=()=>app.querySelectorAll("[data-card]").forEach(el=>qr(el,location.origin+location.pathname+"?card="+el.dataset.card));

function authForm(shop){
 const signup=mode==="signup";
 return `<form class="box" id="auth"><h2>${signup?(shop?"Créez votre carte":"Créez votre espace commerce"):"Connexion"}</h2>
 ${signup?`<label>Nom complet<input id="name" required autocomplete="name"></label>`:""}
 ${signup&&!shop?`<label>Nom du commerce<input id="shopName" required></label><label>Secteur<select id="cat">${typeOptions()}</select></label>`:""}
 <label>Email<input id="email" type="email" required autocomplete="email"></label>
 <label>Mot de passe<input id="pass" type="password" required minlength="8" autocomplete="${signup?"new-password":"current-password"}"></label>
 <button class="main">${signup?(shop?"Obtenir ma carte":"Commencer le mois gratuit"):"Se connecter"}</button>
 ${signup?"":'<button type="button" id="forgot">Mot de passe oublié ?</button>'}
 <button type="button" id="switch">${signup?"J’ai déjà un compte":"Créer un compte"}</button></form>`}
function bindAuth(){
 $("switch").onclick=()=>{mode=mode==="signup"?"login":"signup";render()};
 if($("forgot"))$("forgot").onclick=async()=>{const email=$("email").value.trim();if(!email)return toast("Saisissez d’abord votre email");
  const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname+location.search});toast(error?error.message:"Si ce compte existe, un email vous a été envoyé.")};
 $("auth").onsubmit=async e=>{e.preventDefault();const email=$("email").value,password=$("pass").value;
  if(mode==="login"){const {error}=await sb.auth.signInWithPassword({email,password});if(error)return toast(error.message);return render()}
  const data={full_name:$("name").value.trim(),account_type:joinId?"customer":"shop",shop_name:$("shopName")?.value.trim(),shop_category:$("cat")?.value};
  const r=await sb.auth.signUp({email,password,options:{emailRedirectTo:location.href.split("#")[0],data}});
  if(r.error)return toast(r.error.message);
  if(r.data.session)return render();
  app.innerHTML='<section class="box"><h2>Vérifiez votre email</h2><p>Ouvrez le lien reçu pour activer votre compte (pensez aux spams).</p></section>'}}

function newPassword(){theme(null);app.innerHTML='<form class="box" id="np"><h2>Nouveau mot de passe</h2><label>Nouveau mot de passe<input id="p1" type="password" required minlength="8" autocomplete="new-password"></label><button class="main">Enregistrer</button></form>';
 $("np").onsubmit=async e=>{e.preventDefault();const {error}=await sb.auth.updateUser({password:$("p1").value});if(error)return toast(error.message);recovery=false;history.replaceState(null,"",location.pathname+location.search);toast("Mot de passe modifié");render()}}
async function render(){
 app.className="";
 const {data:{session}}=await sb.auth.getSession();user=session?.user||null;$("out").hidden=!user;profile=null;
 if(recovery&&user)return newPassword();
 if(user)({data:profile}=await sb.from("profiles").select("*").eq("id",user.id).maybeSingle());
 TYPES=(await sb.from("business_types").select("*").order("created_at")).data||[];
 if(joinId){app.className="page";return shopPage()}
 if(cardId)return checkin();
 theme(null);
 if(!user){app.innerHTML=HOME+`<div id="authZone"></div>`+FEATURES;
  const open=m=>{mode=m;$("authZone").innerHTML=authForm(null);bindAuth();$("switch").onclick=()=>open(mode==="signup"?"login":"signup");$("authZone").scrollIntoView({behavior:"smooth"})};
  $("goSignup").onclick=()=>open("signup");$("goLogin").onclick=()=>open("login");return}
 if(profile?.role==="platform_admin")return admin();
 if(profile?.role==="shop_owner")return dashboard();
 return myCards()}

let installEvent=null;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvent=e;const b=$("install");if(b)b.hidden=false});
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(console.error);
const appBox=()=>`<section class="box"><h3>Application sur votre téléphone</h3><button id="install"${installEvent?"":" hidden"}>Installer l’application</button> <button id="notify" class="main">Activer les notifications</button><p class="muted">Sur iPhone : Partager, puis « Sur l’écran d’accueil », et ouvrez l’application avant d’activer les notifications.</p></section>`;
function bindApp(){
 if($("install"))$("install").onclick=async()=>{if(!installEvent)return;installEvent.prompt();await installEvent.userChoice;installEvent=null;$("install").hidden=true};
 if($("notify"))$("notify").onclick=()=>enablePush().catch(e=>{console.error(e);toast("Activation impossible")})}
async function enablePush(){
 if(!("PushManager" in window)||!("Notification" in window))return toast("Notifications non disponibles sur ce navigateur");
 if(await Notification.requestPermission()!=="granted")return toast("Notifications refusées");
 const {data,error}=await sb.functions.invoke("push",{method:"GET"});if(error)throw error;
 const key=Uint8Array.from(atob(data.publicKey.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
 const reg=await navigator.serviceWorker.ready;
 const sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
 const r=await sb.rpc("save_push",{subscription:sub.toJSON()});if(r.error)throw r.error;toast("Notifications activées")}
async function messages(shopId){let q=sb.from("notifications").select("id,title,body,created_at,read_at").eq("user_id",user.id).order("created_at",{ascending:false}).limit(5);if(shopId)q=q.eq("shop_id",shopId);const {data}=await q;if(!data?.length)return "";
 const unread=data.filter(n=>!n.read_at).map(n=>n.id);if(unread.length)sb.from("notifications").update({read_at:new Date().toISOString()}).in("id",unread).then(()=>{});
 return `<section class="box"><h3>Messages</h3>${data.map(n=>`<div class="cust"><b>${n.read_at?"":"🔔 "}${esc(n.title)}</b><br>${esc(n.body)}<br><span class="muted">${when(n.created_at)}</span></div>`).join("")}</section>`}
async function shopPage(){
 const {data:s}=await sb.from("shops").select("*").eq("id",joinId).eq("status","active").maybeSingle();
 if(!s){app.innerHTML='<section class="box"><h2>Commerce introuvable</h2><p>Demandez un nouveau QR code au commerce.</p></section>';return}
 theme(s);const head=`<div class="hero">${banner(s)}${logo(s)}<h1>${esc(s.name)}</h1><p class="muted">${esc(s.category)}</p></div>`;
 if(!user){app.innerHTML=head+`<section class="box">${stamps(0,s)}</section>`+authForm(s);return bindAuth()}
 if(profile?.role!=="customer"){app.innerHTML=head+`<section class="box"><p class="muted">Aperçu : voici la carte vue par vos clients.</p>${stamps(0,s)}</section>`;return}
 const {error}=await sb.from("loyalty_cards").upsert({shop_id:s.id,customer_id:user.id},{onConflict:"shop_id,customer_id",ignoreDuplicates:true});
 if(error)toast(error.message);
 const {data:c}=await sb.from("loyalty_cards").select("id,points").eq("shop_id",s.id).eq("customer_id",user.id).maybeSingle();
 app.innerHTML=head+await messages(s.id)+`<section class="box">${stamps(c?.points||0,s)}${myQr(c?.id)}</section>`+appBox()+`<button id="refresh">Actualiser</button>`;drawCards();bindApp();$("refresh").onclick=render}

async function myCards(){
 const {data}=await sb.from("loyalty_cards").select("id,points,shops(*)").eq("customer_id",user.id);
 app.innerHTML=await messages()+"<h2>Mes cartes</h2>"+((data||[]).filter(c=>c.shops).map(c=>cardBox(c.shops,c.points,c.id)).join("")||'<p>Scannez le QR code d’un commerce pour obtenir votre première carte.</p>')+appBox();drawCards();bindApp()}

const loadImg=src=>new Promise(res=>{const i=new Image();i.crossOrigin="anonymous";i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});
async function poster(s){const src=$("qr").querySelector("canvas"),c=document.createElement("canvas"),x=c.getContext("2d");c.width=1240;c.height=1754;
 x.fillStyle="#fff";x.fillRect(0,0,1240,1754);x.fillStyle=ART[s.template]||"#d6b477";x.fillRect(0,0,1240,36);x.fillRect(0,1718,1240,36);
 x.textAlign="center";x.fillStyle="#17131c";const text=(t,y,size)=>{x.font=`700 ${size}px system-ui,sans-serif`;x.fillText(t,620,y,1100)};
 const img=s.logo_url?await loadImg(s.logo_url):null;if(img){const k=Math.min(300/img.width,300/img.height);x.drawImage(img,620-img.width*k/2,100,img.width*k,img.height*k)}
 text(s.name,500,84);text("Votre carte de fidélité",600,48);text("بطاقة الوفاء الخاصة بك",675,52);
 x.imageSmoothingEnabled=false;x.drawImage(src,270,760,700,700);
 text("Scannez avec votre appareil photo",1555,44);text("امسح الرمز بكاميرا هاتفك",1625,48);
 const a=document.createElement("a");a.download="affiche-qr.png";a.href=c.toDataURL("image/png");a.click()}
const FEATURES_LIST={notifications:"Rappels et notifications aux clients",qr:"QR code personnalisé (couleur et logo)",poster:"Affiche QR à imprimer"};
async function brandQr(el,s){const col=/^#[0-9a-f]{6}$/i.test(s.brand_color)&&s.brand_color!=="#d6b477"?s.brand_color:ART[s.template]||"#d6b477";
 /* darkened so that phone cameras can read it */
 const dark="#"+[1,3,5].map(i=>Math.round(parseInt(col.slice(i,i+2),16)*.55).toString(16).padStart(2,"0")).join("");
 const url=location.origin+location.pathname+"?join="+s.id;el.innerHTML="";new QRCode(el,{text:url,width:700,height:700,colorDark:dark,correctLevel:QRCode.CorrectLevel.H});
 const img=s.logo_url?await loadImg(s.logo_url):null,c=el.querySelector("canvas");if(!img||!c)return;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(275,275,150,150);
 const k=Math.min(130/img.width,130/img.height);x.drawImage(img,350-img.width*k/2,350-img.height*k/2,img.width*k,img.height*k);
 const out=el.querySelector("img");if(out){out.src=c.toDataURL();out.style.display="block";c.style.display="none"}}
function offers(s,plans,has){return `<section class="box"><h3>Mon offre</h3><p class="muted">Offre actuelle : <b>${esc(plans.find(p=>p.code===s.plan)?.name||"Aucune")}</b></p>${plans.map(p=>`<div class="cust"><b>${esc(p.name)} : ${Number(p.price)} TND / mois</b><br><span class="muted">Cartes, visites et QR inclus</span><ul>${p.features.map(f=>`<li>${FEATURES_LIST[f]}</li>`).join("")}</ul>${s.requested_plan===p.code?'<span class="warn">Demande envoyée. Réglez le paiement pour l’activer.</span>':`<button class="main" data-plan="${p.code}">Choisir</button>`}</div>`).join("")}</section>`}
async function dashboard(){
 theme(null);
 const {data:list,error}=await sb.from("shops").select("*").eq("owner_id",user.id).limit(1);
 if(error)return toast(error.message);
 const s=list[0];
 if(!s){const m=user.user_metadata||{};
  app.innerHTML=`<form class="box" id="new"><h2>Créer votre commerce</h2><label>Nom<input id="n" required value="${esc(m.shop_name)}"></label><label>Secteur<select id="c">${typeOptions(m.shop_category)}</select></label><p class="muted">Ce choix est définitif.</p><button class="main">Créer mon commerce</button></form>`;
  $("new").onsubmit=async e=>{e.preventDefault();const {error}=await sb.from("shops").insert({owner_id:user.id,name:$("n").value.trim(),category:$("c").value});if(error)return toast(error.message);render()};return}
 const end=subEnd(s),left=end?daysLeft(end):null;
 const state=s.status!=="active"?"Commerce suspendu":s.subscription_status==="trial"&&left>0?`Essai gratuit : ${left} jour(s) restants`:s.subscription_status==="active"&&(left===null||left>0)?(end?`Abonnement actif jusqu’au ${when(end)}`:"Abonnement actif"):"Abonnement expiré";
 const url=location.origin+location.pathname+"?join="+s.id;
 const {data:cust}=await sb.rpc("shop_customers",{target_shop:s.id});
 const type=TYPES.find(t=>t.name===s.category)||{templates:[s.template],colors:[]};
 const {data:log}=await sb.from("visits").select("id,loyalty_card_id,created_at").eq("shop_id",s.id).is("cancelled_at",null).order("created_at",{ascending:false}).limit(10);
 const who=id=>cust?.find(c=>c.card_id===id)?.full_name||"Client";
 const has=(await sb.rpc("shop_features",{target_shop:s.id})).data||[];
 const plans=(await sb.from("plans").select("*").order("price")).data||[];
 const away=(cust||[]).filter(c=>Date.now()-new Date(c.last_visit||c.joined_at)>30*864e5);
 app.innerHTML=`<h2>${esc(s.name)}</h2><p class="muted">${esc(s.category)} · ${state}</p>${alertLine(s)}
 <section class="box"><h3>Votre QR code</h3><div id="qr"></div>${has.includes("qr")?"":'<p class="muted">🔒 QR personnalisé : option payante</p>'}<button id="copy">Copier le lien</button> <button id="poster">Télécharger l’affiche à imprimer</button> <a href="${esc(url)}" target="_blank"><button>Voir ma page</button></a></section>
 <section class="box"><h3>Clients (${cust?.length||0})</h3>${(cust||[]).map(c=>`<div class="cust row"><span><b>${esc(c.full_name||"Client")}</b><br><span class="muted">${c.points}/${s.reward_threshold} · ${c.visits} visite(s) · dernière : ${when(c.last_visit)}</span></span><span><button class="main" data-add="${c.card_id}">+1 visite</button> ${c.points>=s.reward_threshold?`<button data-gift="${c.card_id}">Offrir le cadeau</button>`:""}</span></div>`).join("")||'<p class="muted">Affichez votre QR en caisse pour accueillir vos premiers clients.</p>'}</section>
 <section class="box"><h3>Clients absents depuis 30 jours (${away.length})</h3>${away.length?'<label>Message<input id="msg" maxlength="200" value="Vous nous manquez ! Passez nous voir bientôt."></label>':""}${away.map(c=>`<div class="cust row"><span>${esc(c.full_name||"Client")}<br><span class="muted">Dernière visite : ${when(c.last_visit)}</span></span>${c.last_reminder&&daysLeft(c.last_reminder)>-7?'<span class="muted">Rappel envoyé</span>':`<button data-remind="${c.card_id}">Envoyer un rappel</button>`}</div>`).join("")||'<p class="muted">Aucun client absent.</p>'}</section>
 <section class="box"><h3>Dernières visites</h3>${(log||[]).map(v=>`<div class="cust row"><span>${esc(who(v.loyalty_card_id))}<br><span class="muted">${new Date(v.created_at).toLocaleString("fr-FR")}</span></span>${Date.now()-new Date(v.created_at)<864e5?`<button data-undo="${v.id}">Annuler</button>`:""}</div>`).join("")||'<p class="muted">Aucune visite.</p>'}</section>
 <form class="box" id="brand"><h3>Mon commerce</h3><label>Logo (PNG, JPG ou WebP, 1 Mo max)<input type="file" id="file" accept="image/png,image/jpeg,image/webp"></label><label>Visites pour obtenir le cadeau<input type="number" id="need" min="2" max="30" value="${s.reward_threshold}" required></label><label>Cadeau<input id="gift" maxlength="60" value="${esc(s.reward_title)}" required></label><button class="main">Enregistrer</button></form>`;
 if(window.QRCode)if(has.includes("qr"))brandQr($("qr"),s);else new QRCode($("qr"),{text:url,width:700,height:700});
 if(!has.includes("notifications"))app.querySelectorAll("[data-remind]").forEach(b=>b.outerHTML='<span class="muted">🔒 Option payante</span>');
 if(!has.includes("poster"))$("poster").hidden=true;
 app.querySelector("section.box").insertAdjacentHTML("beforebegin",offers(s,plans,has));
 app.querySelectorAll("[data-plan]").forEach(b=>b.onclick=async()=>{b.disabled=true;const {error}=await sb.rpc("request_plan",{target_shop:s.id,plan_code:b.dataset.plan});if(error){b.disabled=false;return toast(error.message)}toast("Demande envoyée");dashboard()});
 app.querySelectorAll("[data-remind]").forEach(b=>b.onclick=async()=>{b.disabled=true;const {data,error}=await sb.functions.invoke("push",{body:{card_id:b.dataset.remind,message:$("msg").value}});if(error){b.disabled=false;const d=await error.context?.json?.().catch(()=>null);return toast(d?.error||error.message)}toast(data.delivered?"Notification envoyée":"Message enregistré : le client n’a pas activé les notifications");dashboard()});
 app.querySelectorAll("[data-undo]").forEach(b=>b.onclick=async()=>{b.disabled=true;const {error}=await sb.rpc("cancel_visit",{visit_id:b.dataset.undo});if(error){b.disabled=false;return toast(error.message)}toast("Visite annulée");dashboard()});
 $("brand").insertAdjacentHTML("afterend",'<button id="install" hidden>Installer l’application</button>');if(installEvent)$("install").hidden=false;bindApp();
 $("poster").onclick=()=>poster(s).catch(()=>toast("Impossible de créer l’affiche"));
 $("copy").onclick=()=>navigator.clipboard.writeText(url).then(()=>toast("Lien copié"));
 const act=(sel,fn,msg)=>app.querySelectorAll(sel).forEach(b=>b.onclick=async()=>{b.disabled=true;const {error}=await sb.rpc(fn,{card_id:b.dataset.add||b.dataset.gift});if(error){b.disabled=false;return toast(error.message)}toast(msg);dashboard()});
 act("[data-add]","add_visit","Visite ajoutée");act("[data-gift]","redeem_reward","Cadeau offert");
$("brand").onsubmit=async e=>{e.preventDefault();const v={reward_threshold:+$("need").value,reward_title:$("gift").value.trim()};
  const f=$("file").files[0];
  if(f){const path=`${s.id}/${Date.now()}`;const up=await sb.storage.from("logos").upload(path,f,{contentType:f.type});if(up.error)return toast(up.error.message);v.logo_url=sb.storage.from("logos").getPublicUrl(path).data.publicUrl}
  const {data,error}=await sb.from("shops").update(v).eq("id",s.id).select("id");
  if(error||!data.length)return toast(error?.message||"Modification refusée : abonnement expiré");toast("Enregistré");dashboard()}}

async function admin(){
 const {data,error}=await sb.from("shops").select("*").order("created_at",{ascending:false});
 if(error)return toast(error.message);
 const {data:pays}=await sb.from("payments").select("shop_id,amount,status");
 const plans=(await sb.from("plans").select("*").order("price")).data||[];
 const checks=(name,sel)=>Object.entries(FEATURES_LIST).map(([k,l])=>`<label class="check"><input type="checkbox" name="${name}" value="${k}"${sel.includes(k)?" checked":""}> ${l}</label>`).join("");
 const planForm=p=>`<form class="cust" data-offer="${p?.code||""}"><label>Nom de l’offre<input name="name" required maxlength="40" value="${esc(p?.name)}"></label><label>Prix par mois (TND)<input name="price" type="number" min="0" step="0.001" value="${p?.price??""}" required></label>${checks("f",p?.features||[])}<button class="main">${p?"Enregistrer":"Ajouter l’offre"}</button> ${p?`<button type="button" data-del="${p.code}">Supprimer</button>`:""}</form>`;
 const design=s=>`<details><summary>Design</summary><form data-design="${s.id}"><label>Modèle de page<select name="tpl">${options(Object.entries(THEMES),s.template)}</select></label><label>Couleur<input type="color" name="color" value="${esc(s.brand_color)}"></label><label class="check"><input type="checkbox" name="auto"${s.brand_color==="#d6b477"?" checked":""}> Couleur du modèle</label><button class="main">Appliquer</button></form></details>`;
 const rights=s=>`<details><summary>Offre et permissions${s.requested_plan?" 🔔":""}</summary><form data-rights="${s.id}">${s.requested_plan?`<p class="warn">Demande : ${esc(plans.find(p=>p.code===s.requested_plan)?.name)}</p>`:""}<label>Offre<select name="plan">${options([["","Aucune"],...plans.map(p=>[p.code,p.name])],s.requested_plan||s.plan||"")}</select></label><p class="muted">Ajouter en plus</p>${checks("extra",s.features_extra)}<p class="muted">Retirer</p>${checks("removed",s.features_removed)}<button class="main">Appliquer</button></form></details>`;
 const typeForm=t=>`<form class="cust" data-type="${esc(t?.name||"")}">${t?`<b>${esc(t.name)}</b>`:`<label>Nouveau type<input name="name" required maxlength="40"></label>`}
 <p class="muted">Modèles autorisés</p>${Object.entries(THEMES).map(([k,l])=>`<label class="check"><input type="checkbox" name="tpl" value="${k}"${t?.templates.includes(k)?" checked":""}> ${l}</label>`).join("")}
 <label>Couleurs autorisées (ex. #e5197e, #0b53c4)<input name="colors" value="${esc(t?.colors.join(", "))}"></label><button class="main">${t?"Enregistrer":"Ajouter le type"}</button></form>`;
 app.innerHTML=`<h2>Offres et prix</h2><section class="box">${plans.map(planForm).join("")}<details><summary>➕ Nouvelle offre</summary>${planForm(null)}</details></section><h2>Types de commerce</h2><section class="box">${TYPES.map(t=>`<details><summary>${esc(t.name)}</summary>${typeForm(t)}</details>`).join("")}<details><summary>➕ Nouveau type</summary>${typeForm(null)}</details></section>
 <h2>Tous les commerces (${data.length})</h2>`+(data.map(s=>`<section class="box"><h3>${esc(s.name)}</h3><p class="muted">Statut : ${s.status} · Abonnement : ${s.subscription_status}<br>Fin d’essai : ${when(s.trial_ends_at)}<br>Fin d’abonnement : ${s.subscription_ends_at?when(s.subscription_ends_at):"—"}<br>Total payé : ${(pays||[]).filter(p=>p.shop_id===s.id&&p.status==="paid").reduce((t,p)=>t+Number(p.amount),0).toFixed(2)} TND</p>${alertLine(s)}${design(s)}${rights(s)}<form data-pay="${s.id}"><label>Montant reçu (TND)<input name="paid" type="number" min="0" step="0.001" required></label><label>Durée<select name="months"><option value="1">1 mois</option><option value="3">3 mois</option><option value="6">6 mois</option><option value="12">12 mois</option></select></label><button class="main">Enregistrer le paiement</button></form><label>Type<select data-cat="${s.id}">${typeOptions(s.category)}</select></label><button data-f="admin_set_shop_status" data-v="${s.status==="active"?"suspended":"active"}" data-id="${s.id}">${s.status==="active"?"Suspendre":"Réactiver"}</button> ${s.subscription_status==="active"?`<button data-f="admin_set_subscription" data-v="expired" data-id="${s.id}">Arrêter l’abonnement</button>`:""} <a href="?join=${s.id}" target="_blank"><button>Voir la page</button></a></section>`).join("")||"<p>Aucun commerce inscrit pour le moment.</p>");
 app.querySelectorAll("form[data-pay]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector("button");b.disabled=true;const {error}=await sb.rpc("admin_record_payment",{target_shop:f.dataset.pay,paid:+f.paid.value,months:+f.months.value});if(error){b.disabled=false;return toast(error.message)}toast("Paiement enregistré");admin()});
 app.querySelectorAll("form[data-offer]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();const d=new FormData(f),v={name:String(d.get("name")).trim(),price:+d.get("price"),features:d.getAll("f")},code=f.dataset.offer;
  const {error}=code?await sb.from("plans").update(v).eq("code",code):await sb.from("plans").insert(v);if(error)return toast(error.message);toast("Offre enregistrée");admin()});
 app.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{if(!b.dataset.sure){b.dataset.sure=1;return toast("Appuyez encore pour supprimer")}const {error}=await sb.from("plans").delete().eq("code",b.dataset.del);if(error)return toast(error.message);toast("Offre supprimée");admin()});
 app.querySelectorAll("form[data-design]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();const {error}=await sb.rpc("admin_set_design",{target_shop:f.dataset.design,new_template:f.tpl.value,new_color:f.auto.checked?"#d6b477":f.color.value});if(error)return toast(error.message);toast("Design enregistré")});
 app.querySelectorAll("form[data-rights]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();const d=new FormData(f);const {error}=await sb.rpc("admin_set_plan",{target_shop:f.dataset.rights,plan_code:d.get("plan")||null,extra:d.getAll("extra"),removed:d.getAll("removed")});if(error)return toast(error.message);toast("Permissions enregistrées");admin()});
 app.querySelectorAll("form[data-type]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();const d=new FormData(f);
  const templates=d.getAll("tpl"),colors=String(d.get("colors")||"").split(/[\s,;]+/).filter(Boolean).map(c=>c.toLowerCase());
  if(!templates.length)return toast("Choisissez au moins un modèle");
  if(colors.some(c=>!/^#[0-9a-f]{6}$/.test(c)))return toast("Couleur invalide");
  const name=f.dataset.type||String(d.get("name")).trim();
  const r=f.dataset.type?await sb.from("business_types").update({templates,colors}).eq("name",name):await sb.from("business_types").insert({name,templates,colors});
  if(r.error)return toast(r.error.message);toast("Type enregistré");render()});
 app.querySelectorAll("[data-cat]").forEach(el=>el.onchange=async()=>{const {error}=await sb.rpc("admin_set_category",{target_shop:el.dataset.cat,new_category:el.value});toast(error?error.message:"Type modifié")});
 app.querySelectorAll("[data-f]").forEach(b=>b.onclick=async()=>{const {error}=await sb.rpc(b.dataset.f,{target_shop:b.dataset.id,new_status:b.dataset.v});if(error)return toast(error.message);admin()})}

async function checkin(){
 theme(null);
 if(!user){mode="login";app.innerHTML='<p>Connectez-vous avec le compte du commerce pour valider la visite.</p>'+authForm(null);return bindAuth()}
 const {data:shops}=await sb.from("shops").select("*").eq("owner_id",user.id);
 let s,c;
 for(const shop of shops||[]){const {data}=await sb.rpc("shop_customers",{target_shop:shop.id});c=data?.find(x=>x.card_id===cardId);if(c){s=shop;break}}
 if(!c){app.innerHTML='<section class="box"><h2>Code non reconnu</h2><p>Ce code doit être scanné par le commerce de la carte.</p><a href="./"><button>Accueil</button></a></section>';return}
 app.innerHTML=`<section class="box"><h2>${esc(c.full_name||"Client")}</h2>${stamps(c.points,s)}<button class="main" id="ok">Valider la visite</button> ${c.points>=s.reward_threshold?'<button id="give">Offrir le cadeau</button>':""} <a href="./"><button>Tableau de bord</button></a></section>`;
 const run=(id,fn,msg)=>{const b=$(id);if(b)b.onclick=async()=>{b.disabled=true;const {error}=await sb.rpc(fn,{card_id:cardId});if(error){b.disabled=false;return toast(error.message)}toast(msg);checkin()}};
 run("ok","add_visit","Visite ajoutée");run("give","redeem_reward","Cadeau offert")}

$("out").onclick=async()=>{try{const sub=await (await navigator.serviceWorker?.getRegistration())?.pushManager.getSubscription();if(sub)await sb.rpc("drop_push",{push_endpoint:sub.endpoint})}catch(e){}
 await sb.auth.signOut();mode=joinId?"signup":"login";render()};
sb.auth.onAuthStateChange(e=>{if(e==="PASSWORD_RECOVERY"){recovery=true;setTimeout(newPassword)}});
render().catch(e=>{console.error(e);app.textContent="Connexion impossible. Rechargez la page."});
