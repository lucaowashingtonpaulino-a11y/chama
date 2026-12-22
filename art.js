// SVG do mascote (o foguinho fica em fire.js). Sem imagens externas: leve e funciona offline.

function mascotSVG(mood, color, acc) {
  const eyes = {
    happy: '<circle cx="47" cy="70" r="7" fill="#2b2233"/><circle cx="73" cy="70" r="7" fill="#2b2233"/><circle cx="49.5" cy="67.5" r="2.4" fill="#fff"/><circle cx="75.5" cy="67.5" r="2.4" fill="#fff"/>',
    proud: '<path d="M40 72 q7 -9 14 0" stroke="#2b2233" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M66 72 q7 -9 14 0" stroke="#2b2233" stroke-width="4" fill="none" stroke-linecap="round"/>',
    worried: '<circle cx="47" cy="72" r="6.5" fill="#2b2233"/><circle cx="73" cy="72" r="6.5" fill="#2b2233"/><circle cx="49" cy="70" r="2.2" fill="#fff"/><circle cx="75" cy="70" r="2.2" fill="#fff"/><path d="M39 60 l13 -4" stroke="#2b2233" stroke-width="3" stroke-linecap="round"/><path d="M81 60 l-13 -4" stroke="#2b2233" stroke-width="3" stroke-linecap="round"/>',
    sos: '<circle cx="47" cy="70" r="7" fill="#2b2233"/><circle cx="73" cy="70" r="7" fill="#2b2233"/><circle cx="49.5" cy="67.5" r="2.4" fill="#fff"/><circle cx="75.5" cy="67.5" r="2.4" fill="#fff"/>',
    super: '<path d="M47 62 l2.5 6 6.5 .5 -5 4 1.6 6.4 -5.6 -3.5 -5.6 3.5 1.6 -6.4 -5 -4 6.5 -.5z" fill="#ffd23f" stroke="#2b2233" stroke-width="1.5"/><path d="M73 62 l2.5 6 6.5 .5 -5 4 1.6 6.4 -5.6 -3.5 -5.6 3.5 1.6 -6.4 -5 -4 6.5 -.5z" fill="#ffd23f" stroke="#2b2233" stroke-width="1.5"/>',
  }[mood] || '';
  const mouth = mood === 'worried' ? '<path d="M53 89 q7 -5 14 0" stroke="#2b2233" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
    : mood === 'sos' ? '<ellipse cx="60" cy="89" rx="5" ry="4" fill="#2b2233"/>'
    : '<path d="M50 85 q10 12 20 0 z" fill="#2b2233"/><path d="M55 90 q5 4 10 0" fill="#ff7a8a"/>';
  const accs = {
    laco: '<g transform="translate(78 30) rotate(20)"><path d="M0 0 l-14 -9 v18z M0 0 l14 -9 v18z" fill="#ff4f8b"/><circle r="4" fill="#ff86b0"/></g>',
    cachecol: '<path d="M30 96 q30 14 60 0 v9 q-30 14 -60 0z" fill="#3fb6ff"/><rect x="72" y="100" width="9" height="20" rx="3" fill="#3fb6ff"/>',
    oculos: '<g fill="#1b1b24"><rect x="35" y="62" width="22" height="15" rx="6"/><rect x="63" y="62" width="22" height="15" rx="6"/><rect x="55" y="66" width="10" height="3"/></g>',
    bone: '<path d="M32 46 q28 -28 56 0z" fill="#e23d3d"/><path d="M84 45 q16 2 22 8 q-12 2 -26 -2z" fill="#b82c2c"/>',
    chapeu: '<rect x="42" y="8" width="36" height="30" rx="3" fill="#24212b"/><rect x="34" y="34" width="52" height="7" rx="3" fill="#24212b"/><rect x="42" y="28" width="36" height="5" fill="#ff4f8b"/>',
    coroa: '<path d="M38 40 l6 -24 12 14 4 -18 4 18 12 -14 6 24z" fill="#ffd23f" stroke="#c99a00" stroke-width="2"/><circle cx="60" cy="16" r="3" fill="#ff4f8b"/>',
    flor: '<g transform="translate(84 36)" fill="#ff8fc7"><ellipse cy="-6" rx="4" ry="6"/><ellipse cy="-6" rx="4" ry="6" transform="rotate(72)"/><ellipse cy="-6" rx="4" ry="6" transform="rotate(144)"/><ellipse cy="-6" rx="4" ry="6" transform="rotate(216)"/><ellipse cy="-6" rx="4" ry="6" transform="rotate(288)"/><circle r="3.6" fill="#ffd23f"/></g>',
    fone: '<path d="M21 66 q39 -64 78 0" stroke="#2b2233" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="12" y="57" width="13" height="21" rx="6" fill="#7a5cff"/><rect x="95" y="57" width="13" height="21" rx="6" fill="#7a5cff"/>',
    gravata: '<g transform="translate(60 102)"><path d="M0 0 l-13 -8 v16z M0 0 l13 -8 v16z" fill="#e23d3d"/><circle r="3.6" fill="#b82c2c"/></g>',
    faixa: '<path d="M23 54 q37 -16 74 0 l-1 8 q-36 -15 -72 0z" fill="#ff4f8b"/><path d="M95 56 l12 -6 -2 12z" fill="#e0306f"/>',
    coracao: '<path transform="translate(46 69) scale(1.7)" d="M0 5 C-9 -1 -7 -9 0 -5 C7 -9 9 -1 0 5z" fill="#ff3b6b" stroke="#c4123f" stroke-width=".8"/><path transform="translate(74 69) scale(1.7)" d="M0 5 C-9 -1 -7 -9 0 -5 C7 -9 9 -1 0 5z" fill="#ff3b6b" stroke="#c4123f" stroke-width=".8"/><rect x="54" y="67" width="12" height="3" rx="1.5" fill="#c4123f"/>',
    capa: '<path d="M22 72 q-14 26 0 42 l16 -9z M98 72 q14 26 0 42 l-16 -9z" fill="#d6203a"/><circle cx="60" cy="101" r="4.5" fill="#ffd23f" stroke="#c99a00" stroke-width="1.5"/>',
    mago: '<path d="M62 0 L86 42 H34z" fill="#5a3cff"/><rect x="28" y="38" width="64" height="8" rx="4" fill="#4528c9"/><path transform="translate(58 22) scale(1)" d="M0 -6 l1.8 4 4.4 .4 -3.3 2.9 1 4.3 -3.9 -2.3 -3.9 2.3 1 -4.3 -3.3 -2.9 4.4 -.4z" fill="#ffd23f"/><path transform="translate(70 32) scale(0.6)" d="M0 -6 l1.8 4 4.4 .4 -3.3 2.9 1 4.3 -3.9 -2.3 -3.9 2.3 1 -4.3 -3.3 -2.9 4.4 -.4z" fill="#fff"/>',
    asas: '<g fill="#fff" stroke="#c9d6ff" stroke-width="2"><path d="M22 72 q-24 -14 -18 -38 q15 7 25 26z"/><path d="M98 72 q24 -14 18 -38 q-15 7 -25 26z"/></g>',
    astronauta: '<circle cx="60" cy="68" r="51" fill="#bfe6ff" fill-opacity=".22" stroke="#e3f3ff" stroke-width="4"/><path d="M28 46 q10 -16 26 -20" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="40" y="112" width="40" height="7" rx="3.5" fill="#c9ced8"/>',
    estrelas: '<path d="M34 44 q26 -22 52 0" stroke="#c99a00" stroke-width="3" fill="none"/><path transform="translate(40 38) scale(1.1)" d="M0 -6 l1.8 4 4.4 .4 -3.3 2.9 1 4.3 -3.9 -2.3 -3.9 2.3 1 -4.3 -3.3 -2.9 4.4 -.4z" fill="#ffd23f"/><path transform="translate(60 26) scale(1.5)" d="M0 -6 l1.8 4 4.4 .4 -3.3 2.9 1 4.3 -3.9 -2.3 -3.9 2.3 1 -4.3 -3.3 -2.9 4.4 -.4z" fill="#ffe066"/><path transform="translate(80 38) scale(1.1)" d="M0 -6 l1.8 4 4.4 .4 -3.3 2.9 1 4.3 -3.9 -2.3 -3.9 2.3 1 -4.3 -3.3 -2.9 4.4 -.4z" fill="#ffd23f"/>',
    aureola: '<ellipse cx="60" cy="9" rx="22" ry="6" fill="none" stroke="#ffd23f" stroke-width="4.5"/><ellipse cx="60" cy="9" rx="22" ry="6" fill="none" stroke="#fff6c2" stroke-width="1.5"/>',
    louros: '<g fill="#3fae5a"><ellipse cx="28" cy="68" rx="7" ry="3.2" transform="rotate(-25 28 68)"/><ellipse cx="92" cy="68" rx="7" ry="3.2" transform="rotate(25 92 68)"/><ellipse cx="29" cy="56" rx="7" ry="3.2" transform="rotate(-40 29 56)"/><ellipse cx="91" cy="56" rx="7" ry="3.2" transform="rotate(40 91 56)"/><ellipse cx="34" cy="45" rx="7" ry="3.2" transform="rotate(-52 34 45)"/><ellipse cx="86" cy="45" rx="7" ry="3.2" transform="rotate(52 86 45)"/><ellipse cx="42" cy="36" rx="7" ry="3.2" transform="rotate(-64 42 36)"/><ellipse cx="78" cy="36" rx="7" ry="3.2" transform="rotate(64 78 36)"/><ellipse cx="51" cy="30" rx="7" ry="3.2" transform="rotate(-78 51 30)"/><ellipse cx="69" cy="30" rx="7" ry="3.2" transform="rotate(78 69 30)"/></g><circle cx="60" cy="27" r="3.5" fill="#ffd23f"/>',
  };
  return `<svg class="mascot mood-${mood}" viewBox="0 0 120 120" aria-hidden="true">
  ${mood === 'super' ? '<circle cx="60" cy="72" r="56" fill="#fff" opacity=".18"/>' : ''}
  <ellipse cx="60" cy="114" rx="30" ry="4" fill="#000" opacity=".25"/>
  <path d="M60 18 C66 30 70 24 72 18 C84 34 102 48 102 74 C102 98 84 112 60 112 C36 112 18 98 18 74 C18 50 38 38 46 22 C50 30 54 30 60 18Z" fill="${color}"/>
  <ellipse cx="60" cy="88" rx="26" ry="20" fill="#fff" opacity=".22"/>
  <ellipse cx="36" cy="82" rx="6" ry="4" fill="#ff6f91" opacity=".55"/><ellipse cx="84" cy="82" rx="6" ry="4" fill="#ff6f91" opacity=".55"/>
  ${eyes}${mouth}${accs[acc] || ''}
</svg>`;
}
