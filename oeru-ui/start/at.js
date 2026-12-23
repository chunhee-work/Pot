/* ?at=<screen> opens the copy on that screen */
(function(){var m=/[?&]at=(q|reveal|link|conn|home|t-plan|jobs|community|you|details|premium|w\w+)\b/.exec(location.search),n=0;if(!m)return;
var t=setInterval(function(){if(++n>250)return clearInterval(t);if(!document.getElementById("root").firstElementChild)return;clearInterval(t);
var s=document.createElement("select");s.id="jump";s.appendChild(new Option(m[1]));document.getElementById("strip").appendChild(s);s.dispatchEvent(new Event("change",{bubbles:true}));s.remove()},40)})();
