let kavramlar = [];
let seciliHafta = "hepsi";

const kartKapsayici = document.getElementById("kart-kapsayici");
const sonucSayisi = document.getElementById("sonuc-sayisi");
const aramaKutusu = document.getElementById("arama");
const haftaDugmeleri = document.getElementById("hafta-dugmeleri");
const temaDugmesi = document.getElementById("tema-dugmesi");

function turkceKucukHarf(metin) {
  return metin.toLocaleLowerCase("tr");
}

function kartOlustur(kavram) {
  const kart = document.createElement("article");
  kart.className = "kart";

  const baslik = document.createElement("h2");
  baslik.className = "kart-baslik";
  baslik.textContent = kavram.terim;

  const ingilizce = document.createElement("span");
  ingilizce.className = "ingilizce";
  ingilizce.textContent = kavram.ingilizce;
  baslik.appendChild(ingilizce);

  const hafta = document.createElement("p");
  hafta.className = "etiket";
  hafta.textContent = `Hafta ${kavram.hafta}`;

  const tanim = document.createElement("p");
  tanim.className = "tanim";
  tanim.textContent = kavram.tanim;

  const ornek = document.createElement("p");
  ornek.className = "ornek";
  const ornekBasligi = document.createElement("strong");
  ornekBasligi.textContent = "Örnek: ";
  ornek.appendChild(ornekBasligi);
  ornek.appendChild(document.createTextNode(kavram.ornek));

  kart.append(baslik, hafta, tanim, ornek);
  return kart;
}

function kartlariCiz(liste) {
  kartKapsayici.replaceChildren();

  if (liste.length === 0) {
    const bosDurum = document.createElement("p");
    bosDurum.className = "bos-durum";
    bosDurum.textContent = "Aramanıza uygun kavram yok.";
    kartKapsayici.appendChild(bosDurum);
    sonucSayisi.textContent = "0 kavram gösteriliyor";
    return;
  }

  const parca = document.createDocumentFragment();
  liste.forEach((kavram) => parca.appendChild(kartOlustur(kavram)));
  kartKapsayici.appendChild(parca);
  sonucSayisi.textContent = `${liste.length} kavram gösteriliyor`;
}

function filtreleVeCiz() {
  const aramaMetni = turkceKucukHarf(aramaKutusu.value.trim());

  const filtreliListe = kavramlar.filter((kavram) => {
    const haftaUyumu = seciliHafta === "hepsi" || String(kavram.hafta) === seciliHafta;
    const aramaUyumu =
      aramaMetni === "" ||
      turkceKucukHarf(kavram.terim).includes(aramaMetni) ||
      turkceKucukHarf(kavram.tanim).includes(aramaMetni);

    return haftaUyumu && aramaUyumu;
  });

  kartlariCiz(filtreliListe);
}

function haftaSeciminiGuncelle(secilenDugme) {
  haftaDugmeleri.querySelectorAll(".hafta-dugmesi").forEach((dugme) => {
    const seciliMi = dugme === secilenDugme;
    dugme.classList.toggle("secili", seciliMi);
    dugme.setAttribute("aria-pressed", String(seciliMi));
  });
}

function temaDugmesiniGuncelle() {
  const koyuTemaSecili = document.body.classList.contains("koyu-tema");
  temaDugmesi.textContent = koyuTemaSecili ? "Açık tema" : "Koyu tema";
  temaDugmesi.setAttribute("aria-pressed", String(koyuTemaSecili));
}

async function kavramlariYukle() {
  try {
    const yanit = await fetch("kavramlar.json");
    if (!yanit.ok) {
      throw new Error(`HTTP ${yanit.status}`);
    }

    kavramlar = await yanit.json();
    filtreleVeCiz();
  } catch (hata) {
    kartKapsayici.replaceChildren();
    const hataDurumu = document.createElement("p");
    hataDurumu.className = "hata-durumu";
    hataDurumu.textContent = `Kavramlar yüklenemedi. Lütfen sayfayı yeniden deneyin. (${hata.message})`;
    kartKapsayici.appendChild(hataDurumu);
    sonucSayisi.textContent = "Kavramlar yüklenemedi";
  }
}

aramaKutusu.addEventListener("input", filtreleVeCiz);

haftaDugmeleri.addEventListener("click", (olay) => {
  const dugme = olay.target.closest(".hafta-dugmesi");
  if (!dugme) return;

  seciliHafta = dugme.dataset.hafta;
  haftaSeciminiGuncelle(dugme);
  filtreleVeCiz();
});

temaDugmesi.addEventListener("click", () => {
  document.body.classList.toggle("koyu-tema");
  temaDugmesiniGuncelle();
});

kavramlariYukle();
