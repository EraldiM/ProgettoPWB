// Avvia la richiesta subito, anche se il browser sta ancora leggendo la pagina.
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

function initProfileMenu() {
    const button = document.getElementById("profile");
    const menu = document.getElementById("icon-sub-menu");

    function setOpen(open) {
        menu.hidden = !open;
        button.setAttribute("aria-expanded", String(open));
    }

    function closeOutside(event) {
        if (!menu.hidden && !button.contains(event.target) && !menu.contains(event.target)) {
            setOpen(false);
        }
    }

    button.addEventListener("click", () => setOpen(menu.hidden));
    document.addEventListener("click", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !menu.hidden) {
            setOpen(false);
            button.focus();
        }
    });
}

async function initAccount() {
    initProfileMenu();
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
