// We start the request while the browser is still parsing the page.
const authentication = checkAuthentication();

async function checkAuthentication() {
    try {
        const response = await fetch("/api/me");
        if (!response.ok) throw new Error("HTTP " + response.status);
        const data = await response.json();
        return data.authenticated;
    } catch (error) {
        console.error("Verifica della sessione fallita", error);
        return false;
    }
}

async function logout(){
    try {
        const res = await fetch("/api/logout", {method: "POST"});
        if (!res.ok) return;

        const data = await res.json();
        if (data.success) window.location.reload();
    } catch (error) {
        console.log("Error:", error);
    }
}

function initMenu(button){
    const menu = document.getElementById(button.getAttribute("aria-controls"));
    const mobileMenu = button.id === "menu-button";

    function setOpen(open) {
        if (!mobileMenu) menu.hidden = !open;
        button.setAttribute("aria-expanded", String(open));
    }

    function closeOutside(event) {
        if (button.getAttribute("aria-expanded") === "true" && !button.contains(event.target) && !menu.contains(event.target)) {
            setOpen(false);
        }
    }

    button.addEventListener("click", () => setOpen(button.getAttribute("aria-expanded") !== "true"));
    if (mobileMenu){
        window.matchMedia("(max-width: 480px)").addEventListener("change", () => setOpen(false));
    }
    document.addEventListener("click", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
            setOpen(false);
            button.focus();
        }
    });
}

async function initAccount() {
    initMenu(document.getElementById("menu-button"));
    initMenu(document.getElementById("profile"));
    for (const link of document.querySelectorAll(".navbar a[href]")) {
        if (link.pathname === location.pathname) link.setAttribute("aria-current", "page");
    }

    document.getElementById("submenu-exit-button").addEventListener("click", logout);
    const footerLogout = document.getElementById("footer-logout-button");
    footerLogout?.addEventListener("click", logout);

    const authenticated = await authentication;
    const footerLogin = document.getElementById("footer-login-link");
    if (footerLogin) footerLogin.hidden = authenticated;
    if (footerLogout) footerLogout.hidden = !authenticated;

    document.getElementById("sub-menu-login").hidden = authenticated;
    document.getElementById("sub-menu-signin").hidden = authenticated;
    document.getElementById("sub-menu-profile").hidden = !authenticated;
    document.getElementById("sub-menu-prenotation").hidden = !authenticated;
    document.getElementById("sub-menu-exit").hidden = !authenticated;
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAccount, { once: true });
} else {
    initAccount();
}
