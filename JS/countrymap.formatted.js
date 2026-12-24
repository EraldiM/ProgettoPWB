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

    const limitSize = width => Math.max(100, Math.min(1000, width));

    function zoom(width, x = left + size / 2, y = top + size / 2) {
        size = limitSize(width);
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

    // We keep the same point of the map under the cursor or between the two fingers.
    function zoomAt(width, fromX, fromY, toX = fromX, toY = fromY) {
        const rect = svg.getBoundingClientRect();
        const next = limitSize(width);
        const x = left + (fromX - rect.left) * size / rect.width;
        const y = top + (fromY - rect.top) * size / rect.height;
        zoom(next, x + next * (0.5 - (toX - rect.left) / rect.width),
                   y + next * (0.5 - (toY - rect.top) / rect.height));
    }

    svg.addEventListener("wheel", event => {
        if (!event.deltaY || event.ctrlKey || event.metaKey) return;
        if (size === 1000 && event.deltaY > 0) return;
        event.preventDefault();
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? svg.clientHeight : 1;
        const delta = Math.max(-200, Math.min(200, event.deltaY * unit));
        zoomAt(size * Math.exp(delta * 0.002), event.clientX, event.clientY);
    }, { passive: false });

    // With one finger we can still scroll the page when the whole map is visible.
    svg.addEventListener("touchstart", event => {
        if (event.touches.length > 1 && event.cancelable) event.preventDefault();
    }, { passive: false });

    const pointers = new Map();
    let drag;
    function midpoint() {
        const [a, b] = pointers.values();
        return {
            x: (a.clientX + b.clientX) / 2,
            y: (a.clientY + b.clientY) / 2,
            distance: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY))
        };
    }

    svg.addEventListener("pointerdown", event => {
        if (event.button !== 0 || pointers.size >= 2) return;
        pointers.set(event.pointerId, event);
        drag = null;
        // We capture both fingers so lifting one over a region doesn't select it.
        if (pointers.size === 2) {
            for (const id of pointers.keys()) svg.setPointerCapture(id);
        }
    });

    svg.addEventListener("pointermove", event => {
        if (!pointers.has(event.pointerId)) return;
        if (pointers.size === 2) {
            const before = midpoint();
            pointers.set(event.pointerId, event);
            const after = midpoint();
            zoomAt(size * before.distance / after.distance, before.x, before.y, after.x, after.y);
            return;
        }
        const start = pointers.get(event.pointerId);
        const dx = event.clientX - start.clientX;
        const dy = event.clientY - start.clientY;
        if (size === 1000 || (!drag && Math.hypot(dx, dy) < 5)) return;
        if (!drag) {
            svg.setPointerCapture(event.pointerId);
            drag = { left, top };
        }
        const scale = size / svg.clientWidth;
        zoom(size, drag.left + size / 2 - dx * scale, drag.top + size / 2 - dy * scale);
    });

    for (const type of ["pointerup", "pointercancel", "pointerleave"]) {
        svg.addEventListener(type, event => {
            if (pointers.delete(event.pointerId)) drag = null;
        });
    }
}
