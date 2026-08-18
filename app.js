const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const locateBtn = document.getElementById("locateBtn");
const statusBox = document.getElementById("status");

const map = L.map("map").setView([46.603354, 1.888334], 6);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap"
}).addTo(map);

let marker;

function afficherLieu(lat, lon, nom) {
  map.setView([lat, lon], 14);

  if (marker) {
    map.removeLayer(marker);
  }

  marker = L.marker([lat, lon])
    .addTo(map)
    .bindPopup(nom)
    .openPopup();

  statusBox.textContent = "Zone affichée : " + nom;
}

async function rechercher() {
  const recherche = searchInput.value.trim();

  if (!recherche) {
    statusBox.textContent = "Écris une ville, un quartier ou une adresse.";
    return;
  }

  statusBox.textContent = "Recherche en cours…";

  try {
    const url =
      "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=fr&q=" +
      encodeURIComponent(recherche);

    const reponse = await fetch(url, {
      headers: {
        "Accept-Language": "fr"
      }
    });

    const resultats = await reponse.json();

    if (!resultats.length) {
      statusBox.textContent =
        "Lieu introuvable. Essaie avec la ville et le code postal.";
      return;
    }

    const lieu = resultats[0];

    afficherLieu(
      Number(lieu.lat),
      Number(lieu.lon),
      lieu.display_name
    );
  } catch (erreur) {
    statusBox.textContent =
      "La recherche est momentanément indisponible.";
  }
}

if (searchBtn) {
  searchBtn.addEventListener("click", rechercher);
}

searchInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault();
    rechercher();
  }
});

locateBtn.addEventListener("click", function () {
  if (!navigator.geolocation) {
    statusBox.textContent =
      "La géolocalisation n'est pas disponible.";
    return;
  }

  statusBox.textContent = "Localisation en cours…";

  navigator.geolocation.getCurrentPosition(
    function (position) {
      afficherLieu(
        position.coords.latitude,
        position.coords.longitude,
        "Votre position"
      );
    },
    function () {
      statusBox.textContent =
        "Position indisponible. Recherche une ville manuellement.";
    }
  );
});

document.querySelectorAll(".chip").forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    document.querySelectorAll(".chip").forEach(function (item) {
      item.classList.remove("active");
    });

    bouton.classList.add("active");
  });
});
// Mise à jour automatique des logements selon la zone affichée
map.on("moveend", function () {
  const centre = map.getCenter();

  window.dispatchEvent(
    new CustomEvent("zonechange", {
      detail: {
        lat: centre.lat,
        lon: centre.lng
      }
    })
  );
});
