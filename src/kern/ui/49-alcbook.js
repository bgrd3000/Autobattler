/* Autobattler · Rezeptbuch (Menü): Speicher und Fenster. Gezeigt werden nur noch die Artefakt-Rezepte der Schmiede
   (49-secret-book.js) – je Gerät gemerkt im localStorage (Schlüssel ALCB_K): gehörte Gerüchte, getroffene und geschmiedete Rezepte.
   Die alten Abschnitte (Wesen, Charaktere, Ausrüstung aus Werkstoffen, „Ohne Rezept“) sind am 10.12. entfernt
   (claude/aufraeumen-code-stile.md). */
const ALCB_K = 'kampagne.alcbook';
const alcbGet = () => ls.get(ALCB_K, []);
function alcbAdd(id) {
  const L = alcbGet();
  if (!id || L.includes(id)) return false;
  L.push(id);
  ls.set(ALCB_K, L.slice(-600));
  return true;
}
/* Inhalt des Buchs: die Artefakt-Rezepte hängt 49-secret-book.js an (secBookHTML) */
let alcbHTML = () => '<p class="note">Das Buch merkt sich auf diesem Gerät, welche Artefakt-Rezepte du kennst.</p>';
function alcbRender() {
  const box = $('alcb');
  if (box && $('alcbD').open) box.innerHTML = alcbHTML();
}
if (typeof document !== 'undefined' && typeof SERVER === 'undefined') {
  $('alcbD').addEventListener('toggle', alcbRender);
  regAct({
    alcBook: () => {
      document.body.classList.add('menuOn');
      $('alcbD').open = true;
      hookEmit('menu');
      setTimeout(() => $('alcbD').scrollIntoView({ block: 'start' }), 30);
    }
  });
  hookOn('menu', alcbRender);
}
