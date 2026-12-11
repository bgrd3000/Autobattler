/* Jedes Volk nutzt jeden Stein (Florens, 1.12.; Weg A am 10.12., Doc claude/steine-je-volk.md).
   Rohstoffe: jeder steht bei jedem Volk in mindestens einem Rezept – Grundeinheit (RECF), Charakter (CHR.need) oder er ist
   Werkstoff der Schmiede (FORGE.form, für alle gleich) oder Arkan für die Magie. Element-Steine gehen für alle in die Schmiede. */
{
  const chk = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  const VK = Object.keys(FAC).filter(f => RECF[f] && Object.keys(RECF[f]).length);
  chk(VK.length >= 8, `Völker mit Rezepten: ${VK.length}`);
  const nutzt = (f, k) =>
    Object.keys(RECF[f]).some(r => r.includes(k)) ||
    Object.values(CHR).some(C => C.fac === f && (C.need || []).includes(k)) ||
    !!FORGE.form[k] ||
    /* Arkan ist der Stein der Magie (18-magie.js), jedes Volk hat Magier */
    (k === 'a' && typeof isArkan === 'function');
  for (const f of VK) {
    const fehlt = RK.filter(k => !nutzt(f, k));
    chk(!fehlt.length, `${FAC[f].n}: jeder Rohstoff hat eine Verwendung${fehlt.length ? ' – fehlt: ' + fehlt.map(k => RES[k].n).join(', ') : ''}`);
  }
  chk([...ESK, ...ESR].every(k => RES[k].el), 'Element-Steine: in der Schmiede für alle Völker');
  /* Die Lücken vom 10.12. bleiben geschlossen */
  chk(RECF.zw.el === 'zHB' && RECF.mb.cp === 'rFM' && RECF.sr.hp === 'sBB' && RECF.ba.hn === 'bSP', 'Rezepte: Hellebardiere, Faulgasmörser, Bolzenbock, Speerträger');
}
