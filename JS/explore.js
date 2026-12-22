import { setPopup } from "./utils.js";

const results = document.getElementById("coaches-result");
const main = document.getElementById("explore-div");
const search = document.getElementById("filter-search-button-coaches");
const more = document.getElementById("get-more-coaches");
const disciplines = document.getElementById("discipline-list");
const regions = document.getElementById("region-list");
let filters = { coach_name: "", discipline: "", region: "" };
let lastId = 0;

// We use the same function for both filters since only the URL and the field we read change.
async function loadOptions(select, url, field) {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(response.status);
        for (const item of await response.json()) {
            select.add(new Option(item[field], item[field]));
        }
    } catch (error) {
        setPopup("Filtro non disponibile", "Riprova a caricare la pagina.", main);
    }
}

// We leave the card without a link so the user can't open it while we are waiting for the fetch.
function placeholder() {
    const link = document.createElement("a");
    link.className = "coach-placeholder";
    link.setAttribute("aria-hidden", "true");
    link.innerHTML = `
        <div class="coach-card">
            <p class="coach-fullname"></p>
            <p class="coach-region"></p>
            <div class="discipline-tag-container"></div>
        </div>`;
    return link;
}

// We fill the same card we added before the fetch and give it the link to the coach's page.
function fillCard(link, coach) {
    link.className = "coach-card-anchor";
    link.removeAttribute("aria-hidden");
    link.href = "/public/coach.html?" + new URLSearchParams({ coach_id: coach.id });
    link.querySelector(".coach-fullname").textContent = coach.name + " " + coach.last_name;
    link.querySelector(".coach-region").textContent = coach.region;
    const tags = link.querySelector(".discipline-tag-container");
    for (const category of coach.categories) {
        const tag = document.createElement("span");
        tag.className = "discipline-tag";
        tag.textContent = category;
        tags.append(tag);
    }
}

// We replace the cards when the user searches and keep the ones already shown when they click on +.
async function loadCoaches(url, nextFilters, append = false) {
    search.disabled = more.disabled = true;
    results.setAttribute("aria-busy", "true");
    // We save the previous cards in case the request fails or we don't find any coach.
    const previous = [...results.children];
    // We prepare six cards since we get at most six coaches with each request.
    const cards = Array.from({ length: 6 }, placeholder);
    if (append) results.append(...cards);
    else results.replaceChildren(...cards);

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(response.status);
        const coaches = await response.json();
        if (!coaches.length) {
            results.replaceChildren(...previous);
            if (!previous.length) results.textContent = "Nessun coach disponibile.";
            else setPopup(append ? "Nessun altro coach trovato" : "Nessun coach trovato", "Prova altri filtri.", main);
            return;
        }
        cards.forEach((card, index) => {
            if (coaches[index]) fillCard(card, coaches[index]);
            else card.remove();
        });
        // We only save the new filters if we actually showed the results of this search.
        filters = nextFilters;
        lastId = coaches.at(-1).id;
    } catch (error) {
        results.replaceChildren(...previous);
        setPopup("Impossibile caricare i coach", "Riprova tra poco.", main);
    } finally {
        results.setAttribute("aria-busy", "false");
        search.disabled = false;
        more.disabled = !lastId;
    }
}

search.addEventListener("click", () => {
    const next = {
        coach_name: document.getElementById("filter-search-coach-name").value,
        discipline: disciplines.value,
        region: regions.value
    };
    loadCoaches("/api/filtered-coach?" + new URLSearchParams({ ...next, coach_id: 0 }), next);
});

// We use the filters of the cards on the page even if the user has already changed the fields.
more.addEventListener("click", () => {
    const params = new URLSearchParams({ ...filters, coach_id: lastId });
    loadCoaches("/GET/more-coaches?" + params, filters, true);
});

loadCoaches("/api/coach-list", filters);
loadOptions(disciplines, "/api/disciplines", "category_name");
loadOptions(regions, "/api/regions", "region");
