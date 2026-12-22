
// We use this promise when we want to wait a few milliseconds without blocking the page.
export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// We give the spinner a label so a screen reader can tell the user what we are loading.
export function createSpinner(label = "Caricamento"){
    const wrapper = document.createElement("span");
    wrapper.classList.add("spinner");
    wrapper.setAttribute("role", "status");
    wrapper.setAttribute("aria-label", label);
    const spinner = document.createElement("i");
    spinner.classList.add("fas", "fa-spinner", "fa-spin");
    spinner.setAttribute("aria-hidden", "true");
    wrapper.appendChild(spinner);
    return wrapper;
}

// We let the pop-up stay on the page for three seconds before sliding it back up.
export function createPopup(){
    let popupDiv = document.createElement("div");
    popupDiv.classList.add("pop-up");
    // We wait for the browser to draw the pop-up in its initial position before adding the second class.
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            popupDiv.classList.add("pop-up-transform"); 

            setTimeout(() => {
                popupDiv.addEventListener("transitionend", () => {
                    popupDiv.remove(); // Remove the pop-up once it slides back up
                }, { once: true });

                popupDiv.classList.remove("pop-up-transform"); // Slide the pop-up back up
            }, 3000);
        });
    });
    return popupDiv;
}

export function removePopup(popUp){
    popUp.remove();
}

// We only show one pop-up at a time even if two requests finish together.
export function setPopup(titleText, paragraphText, containerToAppend){
    if(document.querySelector(".pop-up")){return;}
    let popUp = createPopup();
    let title = document.createElement("h1");
    title.textContent = titleText;
    let paragraph = document.createElement("p");
    paragraph.textContent = paragraphText;
    popUp.appendChild(title);
    popUp.appendChild(paragraph);
    containerToAppend.insertBefore(popUp, containerToAppend.firstChild);
}
