import { regions } from "./mapdata.js";

function svgElement(tag, attributes) {
    const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    return element;
}

export function renderMap(container, selectRegion) {
    const svg = svgElement("svg", { role: "group", "aria-label": "Seleziona una regione italiana" });
    const controls = document.createElement("div");
    controls.className = "map-controls";
    container.append(svg, controls);
    let size = 1000;
    let left = 0;
    let top = 0;

    function zoom(width, x = left + size / 2, y = top + size / 2) {
        size = Math.max(100, Math.min(1000, width));
        const clamp = value => Math.max(0, Math.min(1000 - size, value));
        left = clamp(x - size / 2);
        top = clamp(y - size / 2);
        svg.setAttribute("viewBox", [left, top, size, size].join(" "));
        svg.style.touchAction = size === 1000 ? "pan-y" : "none";
    }

    function control(symbol, label, action) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = symbol;
        button.setAttribute("aria-label", label);
        button.addEventListener("click", action);
        controls.append(button);
    }
    control("+", "Ingrandisci", () => zoom(size / 1.5));
    control("−", "Riduci", () => zoom(size * 1.5));
    control("↺", "Mostra tutta l’Italia", () => zoom(1000));
    zoom(1000);

    for (const { name, x, y, path } of regions) {
        const shape = svgElement("path", {
            d: path, tabindex: 0, role: "button", "aria-label": name, "aria-pressed": false
        });
        const title = svgElement("title", {});
        title.textContent = name;
        shape.append(title);
        const label = svgElement("text", { x, y, "aria-hidden": true, "font-size": Math.min(16, 145 / name.length) });
        label.textContent = name;
        svg.append(shape, label);

        function choose() {
            svg.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", false);
            shape.setAttribute("aria-pressed", true);
            const box = shape.getBBox();
            zoom(Math.max(box.width, box.height) * 1.3, box.x + box.width / 2, box.y + box.height / 2);
            selectRegion(name);
        }
        shape.addEventListener("click", choose);
        shape.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                choose();
            }
        });
        shape.addEventListener("focus", () => {
            if (shape.matches(":focus-visible")) zoom(1000);
        });
    }
    const rome = svgElement("rect", { x: 483, y: 460, width: 25, height: 25, fill: "#ff0067", stroke: "white", opacity: 0.8, "pointer-events": "none" });
    const title = svgElement("title", {});
    title.textContent = "Roma";
    rome.append(title);
    svg.append(rome);

    // Lo spostamento è attivo solo quando la mappa è ingrandita.
    let drag;
    svg.addEventListener("pointerdown", event => {
        if (size === 1000) return;
        drag = { x: event.clientX, y: event.clientY, left, top };
    });
    svg.addEventListener("pointermove", event => {
        if (!drag) return;
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        if (Math.hypot(dx, dy) < 5) return;
        svg.setPointerCapture(event.pointerId);
        const scale = size / svg.clientWidth;
        zoom(size, drag.left + size / 2 - dx * scale, drag.top + size / 2 - dy * scale);
    });
    for (const type of ["pointerup", "pointercancel", "pointerleave"]) {
        svg.addEventListener(type, () => { drag = null; });
    }
}
