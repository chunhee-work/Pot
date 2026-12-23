/* ?at=<screen> opens the copy on that screen; oeruAt(screen) goes there later */
(function(){var m=/[?&]at=(q|reveal|link|conn|home|t-plan|jobs|community|you|details|premium|w\w+)\b/.exec(location.search),n=0;
function go(v){var s=document.createElement("select");s.id="jump";s.appendChild(new Option(v));document.getElementById("strip").appendChild(s);s.dispatchEvent(new Event("change",{bubbles:true}));s.remove()}
window.oeruAt=go;if(!m)return;
var t=setInterval(function(){if(++n>250)return clearInterval(t);if(!document.getElementById("root").firstElementChild)return;clearInterval(t);go(m[1])},40)})();
