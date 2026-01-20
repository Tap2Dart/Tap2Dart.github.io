
//-----------------------------------------//
//                  BOARD                  //
//-----------------------------------------//

// Container, in den alle Segment-Buttons eingefügt werden
const segmentContainer = document.getElementById("segments");

// Reihenfolge der Dartboard-Segmente im Uhrzeigersinn (Standard)
const fieldNumbers = [
    20, 1, 18, 4, 13,
    6, 10, 15, 2, 17,
    3, 19, 7, 16, 8,
    11, 14, 9, 12, 5
];

// Gibt an, ob das jeweilige Segment im echten Dartboard dunkel (schwarz) ist
// true  = dunkles Feld --> beim Hover heller machen
// false = helles Feld  --> beim Hover dunkler machen
const isDarkField = [
    true, false, true, false, true,
    false, true, false, true, false,
    true, false, true, false, true,
    false, true, false, true, false
];

// Jedes Segment hat 360° / 20 = 18° Winkelbreite
const anglePerField = 360 / fieldNumbers.length;

// Für jedes der 20 Felder einen unsichtbaren Button erzeugen
fieldNumbers.forEach((fieldValue, index) => {

    // Drehwinkel für dieses Segment
    // index = 0 --> 0°
    // index = 1 --> 18°
    // index = 2 --> 36°
    // usw.
    const rotationAngle = index * anglePerField;

    // Neues Segment-DIV erzeugen
    const segmentElement = document.createElement("div");

    // CSS-Klassen setzen:
    // "segment" = Grundform (unsichtbares Dreieck)
    // "dark" oder "light" = Hover-Effekt abhängig vom echten Feld
    const colorClass = isDarkField[index] ? "dark" : "light";
    segmentElement.className = `segment ${colorClass}`;

    // Segment um den berechneten Winkel drehen
    segmentElement.style.transform = `rotate(${rotationAngle}deg)`;

    // Klick-Event --> zeigt die geworfene Zahl an
    segmentElement.onclick = () => alert(fieldValue);

    // Segment in den Container einfügen
    segmentContainer.appendChild(segmentElement);
});

// Bullseye erzeugen (einfacher Kreis in der Mitte)
const bullElement = document.createElement("div");
bullElement.className = "bull";
// Klick-Event --> zeigt Bull als geworfen an
bullElement.onclick = () => alert("BULL");
segmentContainer.appendChild(bullElement);


// Popup einstellungen

const popupOverlay = document.querySelector(".popup-overlay");
const content = document.querySelector(".content");

// Popup standardmäßig offen
content.style.pointerEvents = "none";

// Save-Button -> Popup schließen
document.getElementById("save-button").addEventListener("click", () => {
    popupOverlay.style.display = "none";
    content.style.pointerEvents = "auto";
});

// 501 / 301 Button Toggle
const button501 = document.getElementById("501-button");
const button301 = document.getElementById("301-button");

button501.addEventListener("click", () => {
    button501.classList.add("active");
    button301.classList.remove("active");
});
button301.addEventListener("click", () => {
    button301.classList.add("active");
    button501.classList.remove("active");
});





// Beispiel: Reset-Button -> Popup wieder öffnen
document.getElementById("reset-button")?.addEventListener("click", () => {
    popupOverlay.style.display = "flex";
    content.style.pointerEvents = "none";
});