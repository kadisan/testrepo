import {conversionOffer as offer, conversionMoney as money, conversionCosts} from './conversion-content.js';

const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
const leaf = '<svg viewBox="0 0 44 60" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" aria-hidden="true"><path d="M20 57c-2-18 2-34 5-51M22 37C9 36 4 26 5 18c11 1 17 8 17 19Zm2-9c13 1 19-7 18-15-10 0-16 6-18 15Zm-3 19c10 2 17-2 20-9-10-2-17 1-20 9ZM25 16C16 14 13 8 15 2c8 1 12 7 10 14Z"/></svg>';
const check = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m4 10 4 4L16 6"/></svg>';
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const fullPhotos = {'erdei-gyokerek.webp':'erdei-gyokerek-hq.webp','marciusi-to.webp':'marciusi-to-hq.webp'};
const photo = (file, alt, width, height, extra = '') => {
  const full = fullPhotos[file] || file;
  const responsive = fullPhotos[file] ? ` srcset="/images/eletutak/${file} ${width}w, /images/eletutak/${full} ${file==='erdei-gyokerek.webp'?1600:1531}w" sizes="(min-width: 901px) 32vw, (min-width: 641px) 45vw, 90vw"` : '';
  const image = `<img src="/images/eletutak/${file}" alt="${escape(alt)}" width="${width}" height="${height}" decoding="async"${responsive} ${extra}>`;
  return !alt ? image : `<button class="et-photo-open" type="button" data-et-photo="/images/eletutak/${full}" data-et-caption="${escape(alt)}" aria-label="Kép megnyitása: ${escape(alt)}">${image}<span class="et-photo-zoom" aria-hidden="true">Nagyítás <span>↗</span></span></button>`;
};
// A working telephone link is the static default. JavaScript offers the
// callback form only after the receiver has confirmed it is available.
const enquiry = (label, cls = '', attributes = '') => `<a class="${cls}" href="tel:${offer.phone}" data-et-enquiry data-et-ready-label="${escape(label)}" ${attributes}>Hívj fel: ${offer.phoneDisplay}${arrow}</a>`;
const call = (label = 'Kérek egy visszahívást', cls = '') => enquiry(label, `et-button ${cls}`);
const brandLogo = (loading='eager', header=false) => `<a class="et-brand et-brand-logo" href="#lp-content" aria-label="Sarkadi Sándor — az oldal tetejére"><img src="${header?'/images/logo/fejlec-logo-sotetzold.webp':'/images/eletutak/sarkadi-sandor-logo.webp'}" width="${header?1128:2171}" height="${header?350:724}" alt="Sarkadi Sándor · Utak · Csend · Jelenlét" loading="${loading}" decoding="async"></a>`;
const giftMark = () => '<p class="et-gift-mark"><a href="#ajandek">Ajándékba is adható</a></p>';
// Exactly one photograph per card. The three lower cards follow the original
// weekend tiles from left to right; a dated choice replaces it with that photo.
const seasonImages = packageId => {
  const index = {one: 0, two: 0, series: 1, plus: 2}[packageId];
  return `<span class="et-season-images" data-et-season-package="${packageId}" data-et-season-default="${index}" aria-hidden="true"><span data-et-season="${index}" style="--et-season-image:url('/images/eletutak/${offer.weekends[index].image}')"></span></span>`;
};
const quoteText = ({text, emphasis}) => {
  const at = emphasis ? text.indexOf(emphasis) : -1;
  const quoted = value => escape(value).replaceAll('„', '»').replaceAll('”', '«');
  return at < 0 ? quoted(text) : `${quoted(text.slice(0, at))}<strong>${quoted(emphasis)}</strong>${quoted(text.slice(at + emphasis.length))}`;
};
const costBreakdown = pack => {
  const costs = conversionCosts(pack);
  const rows = [['Szállás és étkezés díja', costs.stayAndMeals], ['Programvezetés díja', costs.guiding]];
  if (costs.continuation) rows.push(['Személyes folytatás', costs.continuation]);
  return `<dl class="et-cost-breakdown" aria-label="Az összköltség bontása">${rows.map(([label,amount])=>`<div><dt>${label}</dt><dd>${money(amount)}</dd></div>`).join('')}</dl>`;
};
const testimonials = () => offer.testimonials.length ? `<section class="et-section et-testimonials" id="resztvevoi-hangok" aria-labelledby="et-testimonials-title"><div class="et-shell"><div class="et-testimonials-heading et-scene-heading"><div><p class="et-kicker">RÉSZTVEVŐI HANGOK</p><h2 id="et-testimonials-title">Akikkel már találkoztunk az úton.</h2></div><p class="et-testimonials-context">Korábbi zarándokutak résztvevőinek visszajelzéseiből.</p></div><div class="et-testimonial-grid">${offer.testimonials.map((quote,index)=>`<figure class="et-quote${index===0?' et-quote-lead':''}"><blockquote><p><span class="et-quote-open">„</span>${quoteText(quote)}<span class="et-quote-close">”</span></p></blockquote><figcaption>${escape(quote.name)}</figcaption></figure>`).join('')}</div></div></section>` : '';
const overview = () => `<section class="et-section et-overview" aria-labelledby="et-overview-title"><div class="et-shell"><div class="et-overview-heading et-scene-heading"><div><p class="et-kicker">ÖNISMERETI HÉTVÉGÉK A TERMÉSZETBEN</p><h2 id="et-overview-title">A saját ritmusodban.</h2></div><p>Egy hétvégére is érkezhetsz. Az összegek a programvezetés, a szállás és az étkezés együttes költségét mutatják.</p></div><div class="et-overview-grid">${offer.packages.map(pack=>`<a href="#et-csomag-${pack.id}" class="et-overview-card" data-et-tone="${pack.id}"><span>${pack.name}</span><strong>${money(pack.price)} <small>/ fő</small></strong><span class="et-overview-description">${pack.id==='plus'?'Mindhárom hétvége és személyes folytatás':pack.label}</span><span class="et-overview-link">Mit tartalmaz? ${arrow}</span></a>`).join('')}</div><p class="et-overview-links"><a href="#hetvegek">Időpontok</a><a href="#program">Hogyan telik a hétvége?</a><a href="#ajandek">Ajándékba adnám</a></p></div></section>`;

export function renderConversionLanding() {
  const first = offer.packages[0];
  const html = `<a class="et-skip" href="#lp-content">Ugrás a tartalomhoz</a>
<header class="et-header">
  ${brandLogo('eager', true)}
  <button class="et-menu" type="button" aria-expanded="false" aria-controls="et-nav">Menü <span aria-hidden="true">☰</span></button>
  <nav id="et-nav" aria-label="Az oldal részei"><a href="#hetvegek">Időpontok</a><a href="#kiserod">A kísérőd</a><a href="#reszvetel">Részvétel</a>${call('Kérek egy hívást', 'et-button-small')}</nav>
</header>
<main id="lp-content">
  <section class="et-hero" aria-labelledby="et-title">
    <img src="/images/lombkorona-hatter.webp" alt="" width="1670" height="941" class="et-hero-forest" fetchpriority="high" decoding="async">
    <div class="et-hero-wash"></div>
    <div class="et-shell et-hero-inner">
      <p class="et-kicker">ÉLETUTAK TALÁLKOZÁSA <span>BAKONY · 2027. JANUÁR–MÁRCIUS</span></p>
      <h1 id="et-title">${escape(offer.title)}</h1>
      <p class="et-hero-lead">${offer.subtitle}</p>
      <p class="et-hero-text">${escape(offer.introduction)}</p>
      <div class="et-hero-actions">${call()}<a class="et-text-link et-direct-call" href="tel:${offer.phone}">Hívj fel: ${offer.phoneDisplay}</a><a class="et-text-link" href="#hetvegek">Megnézem az időpontokat <span aria-hidden="true">↓</span></a></div>
      <p class="et-hero-assurance">10–15 perces beszélgetés. Nem foglalás, nincs fizetési kötelezettség.<span>Először beszélgetünk. A döntés utána a tiéd.</span></p>
      <ul class="et-hero-facts"><li><strong>3</strong> külön is választható hétvége</li><li><strong>12</strong> fő legfeljebb</li><li><strong>${money(first.price)}</strong> összesen / fő / hétvége</li></ul>
    </div>
    <div class="et-hero-caption"><span>Ősfenyves Vendégházak</span><span>2 éjszaka · 3 étkezés · vezetett program</span></div>
  </section>

  ${overview()}

  <section class="et-section et-intro" id="neked" aria-labelledby="et-intro-title"><div class="et-shell et-intro-grid">
    <div class="et-scene-heading"><p class="et-kicker">AMIKOR VÁLTOZÁSBAN VAGY</p><h2 id="et-intro-title">Nem kell tudnod előre a választ.</h2><span class="et-quiet-branch" aria-hidden="true">${leaf}</span></div>
    <div class="et-intro-copy"><p class="et-large">Talán valami lezárult, vagy benned fogalmazódik valami új.</p><p>Gyaloglással, egyszerű mozdulatokkal és beszélgetéssel adunk teret annak, ami most foglalkoztat.</p><p class="et-intro-note">Akkor is várlak, ha most találkozol velem először, és egyedül érkezel.</p></div>
  </div></section>

  <section class="et-section et-practice" id="program" aria-labelledby="et-practice-title"><div class="et-shell">
    <div class="et-section-heading et-scene-heading"><div><p class="et-kicker">A HÉTVÉGE KÖZEGE</p><h2 id="et-practice-title">A lépések között<br> magadra is figyelhetsz.</h2></div></div>
    <div class="et-practice-grid">
      <figure class="et-walk-photo">${photo('erdei-ut.webp', 'Gyalogló egy napsütötte erdei úton', 688, 1536, 'loading="lazy"')}<figcaption>Úton, a fák között.</figcaption></figure>
      <div class="et-practice-list"><article class="et-scene-heading"><span>01</span><div><h3>Gyaloglás és erdei jelenlét</h3><p>Csendes szakaszokkal gyaloglunk. Megállunk, és figyelünk arra, ami körülvesz.</p></div></article><article class="et-scene-heading"><span>02</span><div><h3>Tai Chi, egyszerű mozdulatokkal</h3><p>Egyszerű mozdulatokkal figyelünk a testünkre. Előképzettségre nincs szükséged.</p></div></article><article class="et-scene-heading"><span>03</span><div><h3>Beszélgetés, valódi figyelemmel</h3><p>Vezetett kérdésekkel dolgozunk. Igény szerint négyszemközti beszélgetésre is van idő.</p></div></article></div>
      <figure class="et-tai-photo">${photo('tai-chi-telen.webp', 'Tai Chi-gyakorlás egy havas kertben', 1080, 1920, 'loading="lazy"')}<figcaption>A mozdulatnak is van helye.</figcaption></figure>
    </div>
    <section class="et-weekend-rhythm" id="hetvege-ritmusa" aria-labelledby="et-rhythm-title">
      <p class="et-kicker">MIRE SZÁMÍTS?</p><h3 id="et-rhythm-title">A hétvége ritmusa</h3>
      <p class="et-rhythm-lead">Egy téli hétvége a Bakonyban: pénteki megérkezés, szombati és vasárnapi vezetett program, legfeljebb 12 fős csoportban.</p>
      <div class="et-rhythm-grid"><div><h4>Közös bázis</h4><p>Két éjszakát töltünk az Ősfenyves Vendégházakban. A konkrét házat és a szobabeosztást előre egyeztetjük. A hétvége költsége három étkezést is tartalmaz.</p></div><div><h4>Kint az erdőben</h4><p>Gyaloglás, csendes szakaszok és egyszerű Tai Chi-mozdulatok váltakoznak. Hidegre, sárra és esetleges hóra is készülj; a programot a téli körülményekhez igazítjuk.</p></div></div>
      <p class="et-rhythm-choice">A beszélgetésben te döntöd el, mennyit osztasz meg. Nem kell személyes dolgokról beszélned, ha nem szeretnél.</p>
      <p class="et-rhythm-note">A konkrét gyalogtávot és terepet előre megadom. A hívásban átbeszéljük a felkészültségedet, az érkezést, a hazautazást és az étkezések részleteit.</p>
      <div class="et-rhythm-links"><a class="et-text-link et-rhythm-link" href="#et-faq-walking">Részletesen: Bírni fogom? ${arrow}</a><a class="et-text-link et-rhythm-link" href="#szallas">Hol töltjük a hétvégét? ${arrow}</a></div>
    </section>
  </div></section>

  ${testimonials()}
  <section class="et-section et-weekends" id="hetvegek" aria-labelledby="et-weekends-title"><div class="et-shell">
    <div class="et-section-heading et-scene-heading"><div><p class="et-kicker">EGYETLEN HÉTVÉGÉRE IS ÉRKEZHETSZ</p><h2 id="et-weekends-title">Három időpont.<br> Válaszd a saját ritmusod.</h2></div><p>Pénteki megérkezés, szombati és vasárnapi program. Két éjszaka a Bakonyban, legfeljebb 12 fős csoportban.</p></div>
    <div class="et-trip-grid">${offer.weekends.map((trip, i) => `<article class="et-trip" data-et-tone="${['one','two','series'][i]}"><figure class="et-trip-figure"><div class="et-trip-photo">${photo(trip.image, trip.alt, trip.width, trip.height, 'loading="lazy"')}<span>${trip.month}<b>0${i + 1}</b></span></div><figcaption class="et-trip-caption">${escape(trip.caption)}${trip.captionNote ? `<span>${escape(trip.captionNote)}</span>` : ''}</figcaption></figure><div class="et-trip-copy"><time datetime="${trip.date}">${trip.label}</time><h3>${trip.title}</h3><p>${trip.text}</p>${giftMark()}${enquiry('Ez a hétvége érdekel', 'et-text-link', `data-et-weekend="${i}"`)}</div></article>`).join('')}</div>
    <div class="et-walk-note">${check}<p>A hétvégék gyalogtávja eltér; a konkrét távot és terepet előre megadom. A felkészültségedet telefonon átbeszéljük, a programot a téli körülményekhez igazítjuk.</p></div>
  </div></section>

  <section class="et-section et-guide" id="kiserod" aria-labelledby="et-guide-title"><div class="et-shell et-guide-grid">
    <figure class="et-portrait">${photo('sarkadi-sandor-fatronk-portre.webp', 'Sarkadi Sándor portréja fekete polárfelsőben, fatörzs előtt', 1122, 1402, 'loading="lazy"')}<figcaption>SARKADI SÁNDOR <span>Találkozunk az ösvényen.</span></figcaption></figure>
    <div class="et-guide-copy et-scene-heading"><p class="et-kicker">AKI AZ ÚTON KÍSÉR</p><h2 id="et-guide-title">Sarkadi Sándor vagyok.</h2><p class="et-large">2014-ben résztvevőként indultam.<br> 2015 óta másokat is kísérek.</p><p>Zarándokkísérőként, integrál szemléletű Tai Chi Flow-oktatóként és minősített erdei jelenlét-vezetőként dolgozom.</p><p>A személyes hátterem keresztény gyökerű. Ezeken a hétvégéken nincs külön vallásos programelem; felekezettől függetlenül várlak.</p>${call('Beszélgetnék Sándorral', 'et-button-outline')}</div>
  </div></section>

  <section class="et-section et-prices" id="reszvetel" aria-labelledby="et-prices-title"><div class="et-shell">
    <div class="et-section-heading et-scene-heading"><div><p class="et-kicker">RÉSZVÉTEL</p><h2 id="et-prices-title">Egy hétvége.<br> Vagy egy teljes téli ív.</h2></div><p>Külön mutatom a szállás és étkezés, valamint a programvezetés díját. A kiemelt összeg a teljes költség.</p></div>
    <div class="et-price-feature" id="et-csomag-one" data-et-tone="one">${seasonImages(first.id)}<div><p class="et-kicker">${first.note}</p><h3>${first.name}</h3><p>${first.label}</p>${costBreakdown(first)}<p class="et-cost-total-label">Összköltség</p><p class="et-main-price">${money(first.price)}<span>/ fő / hétvége</span></p>${giftMark()}${enquiry('Egy hétvége érdekel', 'et-button', 'data-et-package="one"')}</div><div><ul class="et-inclusions">${first.features.map(feature => `<li>${check}<span>${feature}</span></li>`).join('')}</ul><p class="et-price-hint">Még nem kell időpontot választanod. A hívásban ezt is megbeszélhetjük.</p></div></div>
    <p class="et-more-heading">Ha több időt adnál ennek a folyamatnak</p>
    <div class="et-package-grid">${offer.packages.slice(1).map(pack => `<article class="et-package ${pack.recommended ? 'et-package-bonus' : ''}" id="et-csomag-${pack.id}" data-et-tone="${pack.id}"${pack.recommended?' aria-label="Télből tavaszba — Sándor ajánlása"':''}>${seasonImages(pack.id)}<p class="et-package-note">${pack.note}</p><h3>${pack.name}</h3><p class="et-package-description">${pack.label}</p>${pack.comparisonPrice?`<p class="et-comparison-price"><span>Külön-külön:</span> <del>${money(pack.comparisonPrice)}</del></p>`:''}${costBreakdown(pack)}<p class="et-cost-total-label">Összköltség</p><p class="et-package-price">${money(pack.price)}<span>/ fő</span></p>${pack.recommended?`<p class="et-package-uplift"><strong>+${money(pack.price-offer.packages.find(item=>item.id==='series').price)}</strong> a három hétvégéhez képest.</p>`:''}${giftMark()}<ul>${pack.features.map(feature => `<li>${check}<span>${feature}</span></li>`).join('')}</ul>${enquiry('Erről beszélgetnék', 'et-text-link', `data-et-package="${pack.id}"`)}</article>`).join('')}</div>
    <aside class="et-gift" id="ajandek" aria-labelledby="et-gift-title"><div class="et-scene-heading"><h3 id="et-gift-title">Ajándékba is adhatod</h3><p>${escape(offer.gift)}</p><p class="et-gift-details">Az érvényességet, az átadás módját és az időpontválasztást személyesen egyeztetjük.</p><a class="et-text-link" href="mailto:${offer.email}?subject=${encodeURIComponent('Életutak találkozása – ajándékutalvány')}">Inkább e-mailt írok ${arrow}</a></div>${enquiry('Ajándékutalványról beszélgetnék', 'et-button et-button-outline', 'data-et-gift')}</aside>
    <div class="et-price-fine"><p>Az összegek fejenként értendők. A csomagkedvezmény a programvezetés díját csökkenti. Az utazás és a felsorolt három étkezésen felüli étkezések külön fizetendők. A díjak bontását, a fizetés módját és a lemondási feltételeket foglalás előtt írásban megkapod.</p><p>A Télből tavaszba csomag tavaszi kedvezménye a 2027. április 29-én induló négynapos út programdíjára vonatkozik. A tavaszi szállás és étkezés feltételeit, a Tai Chi-alkalmakat és az egyéni napot előre egyeztetjük.</p></div>
  </div></section>

  <section class="et-section et-stay" id="szallas" aria-labelledby="et-stay-title"><div class="et-shell et-stay-grid"><div class="et-scene-heading"><p class="et-kicker">AHOVÁ VISSZAÉRKEZÜNK</p><h2 id="et-stay-title">Közös bázisunk<br> az utak között.</h2></div><div class="et-scene-heading"><h3>Ősfenyves Vendégházak</h3><p>Itt töltjük a hétvége két éjszakáját. A konkrét vendégházat és a szobabeosztást előre egyeztetjük. A két éjszaka és a három étkezés díja ${money(offer.stayAndMealsPerWeekend)}/fő/hétvége, az összköltség részeként.</p><a class="et-text-link" href="https://www.osfenyvesvendeghazak.hu/vendeghazak" target="_blank" rel="noopener noreferrer">Megnézem a vendégházakat ${arrow}</a></div><p class="et-stay-credit">Fotó: <a href="https://www.osfenyvesvendeghazak.hu/vendeghazak" target="_blank" rel="noopener noreferrer">Ősfenyves Vendégházak</a> · A konkrét házat előre egyeztetjük.</p></div></section>

  <section class="et-section et-faq" aria-labelledby="et-faq-title"><div class="et-shell et-faq-grid"><div class="et-scene-heading"><p class="et-kicker">HELYÜK VAN A KÉRDÉSEIDNEK</p><h2 id="et-faq-title">Ami a döntéshez<br> még fontos lehet.</h2><p>Ha más kérdésed is van, a hívásban átbeszéljük.</p></div><div class="et-faq-list">${offer.faq.map(([q,a,id]) => `<details><summary${id?` id="${escape(id)}"`:''}>${q}<span aria-hidden="true">+</span></summary><p>${a}</p></details>`).join('')}</div></div></section>

  <section class="et-section et-contact" id="kapcsolat" aria-labelledby="et-contact-title"><div class="et-shell et-contact-grid">
    <div class="et-contact-copy et-scene-heading"><p class="et-kicker">AZ ELSŐ LÉPÉS EGY BESZÉLGETÉS</p><h2 id="et-contact-title">Nézzük meg,<br> neked szól-e ez az út.</h2><p>Hagyd meg a neved és a telefonszámod. Egy 10–15 perces beszélgetésben átbeszéljük, mivel érkeznél, a gyaloglást és a választott hétvégét.</p><p class="et-callback-promise">${offer.callback}</p><p class="et-small">Az időpontok magyarországi idő szerint értendők. Máskor érkező kérésnél a következő hétköznap 9–19 között kereslek.</p><address><span>Közvetlenül is elérsz</span><a href="tel:${offer.phone}">${offer.phoneDisplay}</a><a href="mailto:${offer.email}">${offer.email}</a></address></div>
    <div class="et-form-wrap"><form id="callback-form" class="et-form" novalidate>
      <div class="et-form-heading et-scene-heading"><span aria-hidden="true">${leaf}</span><div><h3>Kérek egy visszahívást</h3><p>Nem foglalás. Nincs fizetési kötelezettség.</p></div></div>
      <div class="et-selection" hidden><p><span>Erről beszélgetnénk:</span> <strong id="et-selection-text"></strong></p><button type="button" id="et-clear-selection">Még átgondolom</button></div>
      <div class="et-form-row"><label for="et-name">Neved <span aria-hidden="true">*</span><input id="et-name" name="name" autocomplete="name" maxlength="120" required placeholder="Ahogy szólíthatlak" aria-describedby="et-name-help"><small id="et-name-help">A keresztneved is elég.</small></label><label for="et-phone">Telefonszámod <span aria-hidden="true">*</span><input id="et-phone" name="phone" type="tel" autocomplete="tel" maxlength="40" required placeholder="+36 …" aria-describedby="et-phone-help"><small id="et-phone-help">Amelyen visszahívhatlak.</small></label></div>
      <label for="et-enquiry">Miről beszélgessünk? <span class="et-optional">Választható</span><select id="et-enquiry" name="enquiry"><option value="participation">Részvételről érdeklődöm</option><option value="gift">Ajándékot szeretnék</option></select></label>
      <label for="et-reason">Mi hozott most ide? <span class="et-optional">Nem kötelező</span><textarea id="et-reason" name="reason" rows="3" maxlength="970" placeholder="Egy mondat is elég. Telefonon is elmondhatod."></textarea></label>
      <div class="et-honey" aria-hidden="true"><label for="et-website">Weboldal<input id="et-website" name="website" type="text" tabindex="-1" autocomplete="off"></label></div>
      <label class="et-consent" for="et-consent"><input id="et-consent" name="consent" type="checkbox" required><span>Elolvastam az <a href="/eletutak-talalkozasa/adatkezeles/" target="_blank" rel="noopener noreferrer">adatkezelési tájékoztatót</a>, és hozzájárulok, hogy visszahívj. <span aria-hidden="true">*</span></span></label>
      <button class="et-button et-submit" type="submit" disabled>Kérem a visszahívást ${arrow}</button>
      <p class="et-form-availability" id="et-form-availability"><span data-et-availability-label>Közvetlenül is elérsz:</span> <a href="tel:${offer.phone}">Hívj fel: ${offer.phoneDisplay}</a>, vagy <a href="mailto:${offer.email}">írj e-mailt</a>.</p>
      <p id="et-form-status" class="et-form-status" role="status" aria-live="polite" tabindex="-1"></p>
      <noscript><p class="et-form-availability">Az online visszahíváskéréshez JavaScript szükséges. Telefonon és e-mailben közvetlenül is elérsz.</p></noscript>
    </form><div class="et-after-form"><span>01 <b>Megadod az elérhetőséged.</b></span><span>02 <b>Beszélgetünk.</b></span><span>03 <b>Utána döntesz.</b></span></div></div>
  </div></section>
</main>
<footer class="et-footer"><div class="et-shell"><div class="et-footer-top">${brandLogo('lazy')}<p>Életutak találkozása<br> <span>Bakony · 2027. január–március</span></p><a class="et-text-link" href="/#utak">A négy lehetőség ${arrow}</a><a class="et-text-link" href="#lp-content">Az oldal tetejére ↑</a></div><nav class="et-social" aria-label="Kapcsolat és közösségi oldalak"><a href="mailto:${offer.email}">${offer.email}</a><a href="https://www.facebook.com/kardosiandras" target="_blank" rel="noopener noreferrer">Facebook</a><a href="https://belsout.substack.com/" target="_blank" rel="noopener noreferrer">Substack</a><a href="https://www.instagram.com/zarandoklat/" target="_blank" rel="noopener noreferrer">Instagram</a></nav><div class="et-footer-bottom lp-footer-bottom"><span>© ${new Date().getFullYear()} Sarkadi Sándor</span><div><a href="/eletutak-talalkozasa/adatkezeles/">Adatvédelem</a><a href="/eletutak-talalkozasa/impresszum/">Impresszum</a></div></div><p class="et-credits">Fotók: Sarkadi Sándor gyűjteménye · Portré: szerkesztett kép · Erdei nyitókép és gyaloglós programháttér: illusztráció</p></div></footer>
<div class="et-mobile-call" hidden><span>Életutak találkozása<small>Először beszélgetünk.</small></span>${call('Kérek egy hívást', 'et-button-small')}</div>
<dialog class="et-photo-dialog" id="et-photo-dialog" aria-label="Képek nagy méretben"><div class="et-photo-dialog-bar"><span id="et-photo-counter"></span><button type="button" data-photo-close aria-label="Képnézegető bezárása">Bezárás <span aria-hidden="true">×</span></button></div><figure><img id="et-photo-full" alt=""><figcaption id="et-photo-caption"></figcaption></figure><div class="et-photo-dialog-controls"><button type="button" data-photo-prev>← Előző kép</button><a id="et-photo-original" target="_blank" rel="noopener noreferrer">Eredeti méret ↗</a><button type="button" data-photo-next>Következő kép →</button></div></dialog>`;
  // Show a compact offer before long cards; help newcomers picture the weekend
  // before the full biography and detailed package comparison.
  const order=['et-overview','et-intro','et-weekends','et-practice',...(offer.testimonials.length?['et-testimonials']:[]),'et-guide','et-prices','et-stay','et-faq','et-contact'];
  const sections=[...html.matchAll(/<section class="et-section (et-[^" ]+)[^"]*"[^>]*>/g)];
  const end=html.indexOf('</main>');
  const byName=new Map(sections.map((match,index)=>[match[1],html.slice(match.index,sections[index+1]?.index??end)]));
  if(order.length!==byName.size||order.some(name=>!byName.has(name)))throw new Error('Incomplete conversion layout');
  return html.slice(0,sections[0].index)+order.map(name=>byName.get(name)).join('')+html.slice(end);
}
