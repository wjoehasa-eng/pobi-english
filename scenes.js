/* Pobi English — 인라인 SVG 미니 씬 일러스트 (외부 GIF 없음, CSS 애니메이션 전용) */
(function () {
  'use strict';

  var S = {};

  /* ── 공통 헬퍼 ─────────────────────────────────────────── */
  function svg(inner, cls) {
    return '<svg class="scene-svg ' + (cls || '') + '" viewBox="0 0 240 132" ' +
      'xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }

  /* ── Stage 1 · 현관 (신발·가방이 통통) ─────────────────── */
  S.entry = svg(
    '<ellipse cx="120" cy="118" rx="94" ry="7" fill="#0B1B2B" opacity=".05"/>' +
    '<g class="sc-door">' +
      '<rect x="140" y="20" width="64" height="94" rx="7" fill="#DCE9FA"/>' +
      '<rect x="146" y="26" width="52" height="88" rx="5" fill="#FBFDFF" stroke="#C9D9EE" stroke-width="2"/>' +
      '<rect x="152" y="32" width="40" height="34" rx="4" fill="#E8F1FF"/>' +
      '<circle cx="190" cy="73" r="3.6" fill="#9DB1C9"/>' +
    '</g>' +
    '<path d="M32 112h176" stroke="#DCE4EE" stroke-width="3" stroke-linecap="round"/>' +
    '<g class="sc-shoe sc-shoe-1">' +
      '<path d="M40 104c0-7 5-11 13-11 7 0 9 3 15 6 6 3 14 4 14 10v4H40z" fill="#3182F6"/>' +
      '<path d="M40 104h42" stroke="#1B64DA" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M51 96l4 6M60 97l4 6" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>' +
    '</g>' +
    '<g class="sc-shoe sc-shoe-2">' +
      '<path d="M86 108c0-6 4-9 11-9 6 0 8 2 13 5 5 2 12 3 12 8v3H86z" fill="#6FA8FF"/>' +
      '<path d="M86 108h36" stroke="#3182F6" stroke-width="2.2" stroke-linecap="round"/>' +
    '</g>' +
    '<g class="sc-bag">' +
      '<rect x="98" y="60" width="34" height="38" rx="9" fill="#FFB020"/>' +
      '<path d="M104 60c0-9 4-14 11-14s11 5 11 14" stroke="#E08C00" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<rect x="107" y="76" width="16" height="10" rx="3" fill="#FFD37A"/>' +
    '</g>' +
    '<g class="sc-puff"><circle cx="176" cy="42" r="6" fill="#DCE9FA"/><circle cx="188" cy="34" r="4" fill="#E9F2FE"/></g>',
    'sc-entry'
  );

  /* ── Stage 2 · 마트 (카트가 데구루루) ──────────────────── */
  S.market = svg(
    '<ellipse cx="120" cy="118" rx="96" ry="7" fill="#0B1B2B" opacity=".05"/>' +
    '<g opacity=".55">' +
      '<rect x="18" y="40" width="52" height="6" rx="3" fill="#CFE3D8"/>' +
      '<rect x="18" y="62" width="44" height="6" rx="3" fill="#DFEDE5"/>' +
      '<rect x="18" y="84" width="52" height="6" rx="3" fill="#CFE3D8"/>' +
      '<rect x="28" y="30" width="12" height="14" rx="3" fill="#BFE3CF"/>' +
      '<rect x="46" y="52" width="10" height="14" rx="3" fill="#E7C9A8"/>' +
    '</g>' +
    '<path d="M26 112h190" stroke="#DDE7DF" stroke-width="3" stroke-linecap="round"/>' +
    '<g class="sc-cart">' +
      '<path d="M84 52h16l10 40h64l12-30H104" stroke="#00A05A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<path d="M112 62h66l-8 22h-52z" fill="#B8EBCF"/>' +
      '<rect x="120" y="44" width="16" height="20" rx="4" fill="#FFFFFF" stroke="#00A05A" stroke-width="2.4"/>' +
      '<circle class="sc-apple" cx="150" cy="56" r="9" fill="#FF6B6B"/>' +
      '<path d="M150 47c1-4 4-5 6-5" stroke="#6BAE6B" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="163" y="48" width="14" height="18" rx="3" fill="#FFD166"/>' +
    '</g>' +
    '<g class="sc-wheel sc-wheel-1"><circle cx="118" cy="100" r="9" fill="#0B1B2B"/><circle cx="118" cy="100" r="3.4" fill="#FFFFFF"/><path d="M118 92v16M110 100h16" stroke="#FFFFFF" stroke-width="1.6"/></g>' +
    '<g class="sc-wheel sc-wheel-2"><circle cx="168" cy="100" r="9" fill="#0B1B2B"/><circle cx="168" cy="100" r="3.4" fill="#FFFFFF"/><path d="M168 92v16M160 100h16" stroke="#FFFFFF" stroke-width="1.6"/></g>' +
    '<g class="sc-coin"><circle cx="206" cy="34" r="5" fill="#FFC94D"/><circle cx="192" cy="24" r="3.4" fill="#FFE29A"/></g>',
    'sc-market'
  );

  /* ── Stage 3 · 학교 (종이 딸랑딸랑) ─────────────────────── */
  S.school = svg(
    '<ellipse cx="120" cy="118" rx="98" ry="7" fill="#0B1B2B" opacity=".05"/>' +
    '<rect x="46" y="52" width="132" height="62" rx="8" fill="#FFF2D9"/>' +
    '<path d="M38 54l72-30 72 30z" fill="#FFC24B"/>' +
    '<rect x="60" y="66" width="20" height="16" rx="3" fill="#FFFFFF"/>' +
    '<rect x="94" y="66" width="20" height="16" rx="3" fill="#FFFFFF"/>' +
    '<rect x="128" y="66" width="20" height="16" rx="3" fill="#FFFFFF"/>' +
    '<rect x="162" y="66" width="20" height="16" rx="3" fill="#FFFFFF"/>' +
    '<rect x="106" y="90" width="24" height="24" rx="4" fill="#E8A21C"/>' +
    '<path d="M130 114V98a6 6 0 0 0-12 0v16" fill="#FFF2D9"/>' +
    '<g class="sc-bell"><path d="M120 18v10" stroke="#8B95A1" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M106 44c0-8 6-16 14-16s14 8 14 16l3 6h-34z" fill="#FFD166" stroke="#E0A400" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<circle cx="120" cy="53" r="4" fill="#E0A400"/></g>' +
    '<g class="sc-ring"><circle cx="94" cy="34" r="7" stroke="#FFC24B" stroke-width="3" fill="none"/>' +
      '<circle cx="146" cy="34" r="7" stroke="#FFC24B" stroke-width="3" fill="none"/></g>' +
    '<g class="sc-kid"><circle cx="196" cy="92" r="8" fill="#FFD3B6"/><rect x="188" y="100" width="16" height="14" rx="6" fill="#3182F6"/></g>',
    'sc-school'
  );

  /* ── Stage 4 · 병원 (하트가 두근두근) ──────────────────── */
  S.clinic = svg(
    '<ellipse cx="120" cy="118" rx="94" ry="7" fill="#0B1B2B" opacity=".05"/>' +
    '<rect x="40" y="34" width="92" height="76" rx="10" fill="#FFEEF0"/>' +
    '<rect x="78" y="52" width="16" height="40" rx="4" fill="#F04452"/>' +
    '<rect x="66" y="64" width="40" height="16" rx="4" fill="#F04452"/>' +
    '<g class="sc-heart">' +
      '<path d="M176 74c0-9-7-16-16-16-6 0-11 3-14 8-3-5-8-8-14-8-9 0-16 7-16 16 0 15 22 28 30 33 8-5 30-18 30-33z" fill="#FF8A9B"/>' +
      '<path d="M150 66l-6 10h8l-6 11" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
    '</g>' +
    '<g class="sc-beat"><path d="M158 34h44" stroke="#F04452" stroke-width="3" stroke-linecap="round" opacity=".5"/>' +
      '<path d="M162 44h10l4-8 6 16 5-8h15" stroke="#F04452" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>' +
    '<path d="M30 110h180" stroke="#F3DEE1" stroke-width="3" stroke-linecap="round"/>',
    'sc-clinic'
  );

  /* ── Stage 5 · 대화 (말풍선이 톡톡) ─────────────────────── */
  S.talk = svg(
    '<ellipse cx="120" cy="118" rx="94" ry="7" fill="#0B1B2B" opacity=".05"/>' +
    '<g class="sc-face-l"><circle cx="70" cy="94" r="17" fill="#FFE0C2"/><circle cx="64" cy="92" r="2.4" fill="#3A3A3A"/><circle cx="76" cy="92" r="2.4" fill="#3A3A3A"/><path d="M64 100c4 4 8 4 12 0" stroke="#3A3A3A" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M55 82c4-10 26-10 30 0" fill="#6B4A34"/></g>' +
    '<g class="sc-face-r"><circle cx="172" cy="94" r="17" fill="#FFE0C2"/><circle cx="166" cy="92" r="2.4" fill="#3A3A3A"/><circle cx="178" cy="92" r="2.4" fill="#3A3A3A"/><path d="M166 101c4 3 8 3 12 0" stroke="#3A3A3A" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M157 83c4-11 26-11 30 0" fill="#2E2A28"/></g>' +
    '<g class="sc-bubble sc-bubble-1"><rect x="64" y="22" width="66" height="34" rx="14" fill="#7C5CFC"/><path d="M84 56l-4 10 14-10z" fill="#7C5CFC"/><circle cx="84" cy="39" r="3.4" fill="#fff"/><circle cx="97" cy="39" r="3.4" fill="#fff"/><circle cx="110" cy="39" r="3.4" fill="#fff"/></g>' +
    '<g class="sc-bubble sc-bubble-2"><rect x="128" y="34" width="78" height="30" rx="13" fill="#3182F6"/><path d="M184 64l6 9 2-11z" fill="#3182F6"/><rect x="140" y="44" width="38" height="4" rx="2" fill="#fff" opacity=".9"/><rect x="140" y="52" width="24" height="4" rx="2" fill="#fff" opacity=".6"/></g>' +
    '<g class="sc-spark"><path d="M120 18v6M114 21h12" stroke="#FFC24B" stroke-width="2.6" stroke-linecap="round"/></g>',
    'sc-talk'
  );

  /* ── Stage 6 · 롤플레이 (공 주고받기) ──────────────────── */
  S.play = svg(
    '<ellipse cx="120" cy="118" rx="96" ry="7" fill="#0B1B2B" opacity=".05"/>' +
    '<path d="M26 112h188" stroke="#D6EFEA" stroke-width="3" stroke-linecap="round"/>' +
    '<g class="sc-p1"><circle cx="62" cy="76" r="14" fill="#FFE0C2"/><circle cx="57" cy="74" r="2.2" fill="#333"/><circle cx="67" cy="74" r="2.2" fill="#333"/><path d="M57 82c3 3 7 3 10 0" stroke="#333" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="50" y="90" width="24" height="22" rx="8" fill="#00B76A"/><path d="M74 98l14 6" stroke="#FFE0C2" stroke-width="4" stroke-linecap="round"/></g>' +
    '<g class="sc-p2"><circle cx="180" cy="76" r="14" fill="#FFE0C2"/><circle cx="175" cy="74" r="2.2" fill="#333"/><circle cx="185" cy="74" r="2.2" fill="#333"/><path d="M175 82c3 3 7 3 10 0" stroke="#333" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="168" y="90" width="24" height="22" rx="8" fill="#7C5CFC"/><path d="M168 98l-14 6" stroke="#FFE0C2" stroke-width="4" stroke-linecap="round"/></g>' +
    '<g class="sc-ball"><circle cx="121" cy="46" r="13" fill="#FFC24B"/><path d="M108 46h26M121 33c6 8 6 18 0 26M121 33c-6 8-6 18 0 26" stroke="#E09A00" stroke-width="2" fill="none"/></g>' +
    '<g class="sc-arc"><path d="M80 60c14-22 66-22 80 0" stroke="#BFE3DA" stroke-width="2.6" stroke-dasharray="5 7" fill="none" stroke-linecap="round"/></g>' +
    '<g class="sc-bubble sc-bubble-1"><rect x="96" y="14" width="48" height="22" rx="10" fill="#FFFFFF" stroke="#DCE4EE" stroke-width="2"/><circle cx="112" cy="25" r="2.4" fill="#8B95A1"/><circle cx="121" cy="25" r="2.4" fill="#8B95A1"/><circle cx="130" cy="25" r="2.4" fill="#8B95A1"/></g>',
    'sc-play'
  );

  /* ── Stage 1 · 잠자리 (달·이불·Zzz) ───────────────────── */
  S.bed = svg(
    '<ellipse cx="120" cy="118" rx="96" ry="7" fill="#0B1B2B" opacity=".05"/>' +
    '<g class="sc-moon"><circle cx="196" cy="34" r="13" fill="#FFD98A"/><circle cx="190" cy="30" r="11" fill="#F2F4F6"/></g>' +
    '<g class="sc-star"><circle cx="58" cy="26" r="2.4" fill="#FFD98A"/><circle cx="88" cy="18" r="1.8" fill="#FFE7B8"/><circle cx="30" cy="52" r="1.8" fill="#FFE7B8"/></g>' +
    '<path d="M26 112h188" stroke="#E3E0F0" stroke-width="3" stroke-linecap="round"/>' +
    '<rect x="40" y="76" width="160" height="36" rx="10" fill="#8AB6FF"/>' +
    '<rect x="40" y="62" width="52" height="20" rx="8" fill="#F6FAFF" stroke="#C9D9EE" stroke-width="2"/>' +
    '<path d="M32 76c0-6 5-10 12-10h142c9 0 14 5 14 12v34H32z" fill="#C7DCFF"/>' +
    '<path d="M92 76h108v24H92z" fill="#EAF3FF" opacity=".65"/>' +
    '<g class="sc-zzz"><text x="150" y="52" font-size="16" font-weight="800" fill="#7C5CFC" font-family="sans-serif">z</text>' +
      '<text x="166" y="38" font-size="12" font-weight="800" fill="#9B85FF" font-family="sans-serif">z</text></g>' +
    '<g class="sc-sleep-head"><circle cx="66" cy="58" r="12" fill="#FFE0C2"/><path d="M58 50c2-6 14-6 16 0" fill="#4A3428"/><path d="M62 58h2M68 58h2" stroke="#3A3A3A" stroke-width="1.8" stroke-linecap="round"/></g>',
    'sc-bed'
  );

  /* ── 식탁 (김 나는 그릇) ──────────────────────────────── */
  S.meal = svg(
    '<ellipse cx="120" cy="118" rx="94" ry="7" fill="#0B1B2B" opacity=".05"/>' +
    '<rect x="26" y="86" width="188" height="10" rx="5" fill="#E7C9A8"/>' +
    '<rect x="46" y="96" width="8" height="18" rx="4" fill="#D3B08C"/>' +
    '<rect x="186" y="96" width="8" height="18" rx="4" fill="#D3B08C"/>' +
    '<g class="sc-bowl"><ellipse cx="120" cy="80" rx="38" ry="12" fill="#FFFFFF" stroke="#DCE4EE" stroke-width="2"/>' +
      '<path d="M84 80c0 14 16 22 36 22s36-8 36-22z" fill="#F6FAFF" stroke="#DCE4EE" stroke-width="2"/>' +
      '<ellipse cx="120" cy="80" rx="26" ry="7" fill="#FFE0B2"/></g>' +
    '<g class="sc-steam"><path d="M108 58c-6-6 6-10 0-16" stroke="#C9D6E6" stroke-width="3" stroke-linecap="round" fill="none"/>' +
      '<path d="M126 56c-6-6 6-10 0-16" stroke="#D6E2F0" stroke-width="3" stroke-linecap="round" fill="none"/></g>' +
    '<g class="sc-spoon"><ellipse cx="178" cy="74" rx="7" ry="10" fill="#C9D6E6"/><path d="M178 84v14" stroke="#C9D6E6" stroke-width="4" stroke-linecap="round"/></g>' +
    '<g class="sc-cup"><rect x="46" y="64" width="20" height="22" rx="4" fill="#FFD166"/><path d="M66 70h6a5 5 0 0 1 0 10h-6" stroke="#E8B45A" stroke-width="2.4" fill="none"/></g>',
    'sc-meal'
  );

  /* ── 거리 (횡단보도·손잡기) ───────────────────────────── */
  S.street = svg(
    '<ellipse cx="120" cy="120" rx="98" ry="6" fill="#0B1B2B" opacity=".05"/>' +
    '<rect x="0" y="96" width="240" height="26" fill="#E9EDF2"/>' +
    '<g class="sc-zebra"><rect x="96" y="98" width="9" height="22" rx="2" fill="#FFFFFF"/><rect x="112" y="98" width="9" height="22" rx="2" fill="#FFFFFF"/><rect x="128" y="98" width="9" height="22" rx="2" fill="#FFFFFF"/><rect x="144" y="98" width="9" height="22" rx="2" fill="#FFFFFF"/></g>' +
    '<rect x="196" y="24" width="7" height="74" rx="3" fill="#B8C4D2"/>' +
    '<g class="sc-light"><rect x="184" y="16" width="30" height="46" rx="8" fill="#3D4A5C"/>' +
      '<circle cx="199" cy="28" r="5" fill="#FF7A7A"/><circle cx="199" cy="39" r="5" fill="#FFD166"/><circle cx="199" cy="50" r="5" fill="#7FE0A8"/></g>' +
    '<g class="sc-person"><circle cx="74" cy="56" r="9" fill="#FFE0C2"/><path d="M65 48c2-7 16-7 18 0" fill="#3A3A3A"/><rect x="66" y="66" width="16" height="28" rx="7" fill="#3182F6"/><path d="M66 92l-4 16M82 92l4 16" stroke="#3A3A3A" stroke-width="4" stroke-linecap="round"/><path d="M82 76l14 6" stroke="#FFE0C2" stroke-width="4" stroke-linecap="round"/></g>' +
    '<g class="sc-kid2"><circle cx="110" cy="72" r="7" fill="#FFE0C2"/><rect x="103" y="80" width="13" height="20" rx="6" fill="#FFB020"/><path d="M110 100l-3 10M113 100l3 10" stroke="#3A3A3A" stroke-width="3.4" stroke-linecap="round"/><path d="M103 86l-9 4" stroke="#FFE0C2" stroke-width="3.4" stroke-linecap="round"/></g>' +
    '<g class="sc-car"><rect x="14" y="78" width="46" height="18" rx="7" fill="#7C5CFC"/><path d="M22 78l6-10h18l6 10" fill="#9B85FF"/><circle cx="26" cy="97" r="5" fill="#2B3140"/><circle cx="50" cy="97" r="5" fill="#2B3140"/></g>',
    'sc-street'
  );

  /* ── 스트릭 불꽃 ──────────────────────────────────────── */
  S.flame = svg(
    '<g class="sc-flame">' +
      '<path d="M120 16c14 22 30 28 30 50 0 20-14 34-30 34s-30-14-30-34c0-12 7-20 13-27 5-6 6-13 3-20 8 3 12 8 14 14 3-6 3-12 0-17z" fill="#FF9F1C"/>' +
      '<path d="M120 44c8 12 16 16 16 28 0 11-8 18-16 18s-16-7-16-18c0-8 8-14 10-20 2 5 4 7 6 8-1-6 0-11 0-16z" fill="#FFD166"/>' +
      '<path d="M120 72c4 5 7 7 7 12 0 5-3 8-7 8s-7-3-7-8c0-4 4-8 7-12z" fill="#FFF3C4"/>' +
    '</g>' +
    '<circle class="sc-spark-1" cx="76" cy="34" r="2.6" fill="#FFC24B"/>' +
    '<circle class="sc-spark-2" cx="166" cy="28" r="2" fill="#FFD166"/>',
    'sc-flame-wrap'
  );

  /* ── 포비 (마스코트) ──────────────────────────────────── */
  S.pobi = svg(
    '<ellipse cx="120" cy="118" rx="46" ry="6" fill="#0B1B2B" opacity=".07"/>' +
    '<g class="sc-pobi">' +
      '<path d="M84 48c-9-9-9-22 0-26 8-4 17 4 19 13" fill="#4A90FF"/>' +
      '<path d="M156 48c9-9 9-22 0-26-8-4-17 4-19 13" fill="#4A90FF"/>' +
      '<ellipse cx="120" cy="76" rx="42" ry="36" fill="#3182F6"/>' +
      '<ellipse cx="120" cy="86" rx="30" ry="24" fill="#EAF3FF"/>' +
      '<g class="sc-pobi-eyes"><ellipse cx="106" cy="70" rx="4.6" ry="5.4" fill="#14243A"/><ellipse cx="134" cy="70" rx="4.6" ry="5.4" fill="#14243A"/>' +
        '<circle cx="107.6" cy="68" r="1.6" fill="#fff"/><circle cx="135.6" cy="68" r="1.6" fill="#fff"/></g>' +
      '<path d="M114 86c3 4 9 4 12 0" stroke="#14243A" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="93" cy="83" rx="5" ry="3.4" fill="#FFB4C0" opacity=".75"/>' +
      '<ellipse cx="147" cy="83" rx="5" ry="3.4" fill="#FFB4C0" opacity=".75"/>' +
      '<path d="M78 84c-8 2-12 8-10 13" stroke="#3182F6" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M162 84c8 2 12 8 10 13" stroke="#3182F6" stroke-width="6" stroke-linecap="round"/>' +
    '</g>',
    'sc-pobi-wrap'
  );

  /* ── 앱 아이콘용 (정적) ──────────────────────────────── */
  S.icon = '<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">' +
    '<rect width="240" height="240" rx="54" fill="#3182F6"/>' +
    '<path d="M76 84c-8-9-8-21 0-25 8-4 16 4 18 13" fill="#8AB6FF"/>' +
    '<path d="M164 84c8-9 8-21 0-25-8-4-16 4-18 13" fill="#8AB6FF"/>' +
    '<ellipse cx="120" cy="140" rx="52" ry="44" fill="#FFFFFF"/>' +
    '<ellipse cx="104" cy="132" rx="6" ry="7" fill="#14243A"/>' +
    '<ellipse cx="136" cy="132" rx="6" ry="7" fill="#14243A"/>' +
    '<path d="M110 152c5 6 15 6 20 0" stroke="#14243A" stroke-width="5" stroke-linecap="round" fill="none"/>' +
    '<ellipse cx="88" cy="146" rx="7" ry="5" fill="#FFB4C0"/>' +
    '<ellipse cx="152" cy="146" rx="7" ry="5" fill="#FFB4C0"/>' +
    '</svg>';

  window.PEScenes = {
    get: function (key) { return S[key] || S.play; },
    all: S
  };
})();
