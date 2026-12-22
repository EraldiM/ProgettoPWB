
export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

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

export function createPopup(){
    let popupDiv = document.createElement("div");
    popupDiv.classList.add("pop-up");
    // We make sure that the browser first render the pop-up and then we give to then div the other class.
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
