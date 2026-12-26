const paths={
swords:'M4 3 8 4l12 12-4 4L4 8z M17 14l-4 4m4-1 4 4M13 9l5-5 3-1-1 4-5 5m-5 3-6 6m0-7 6 6',
grid:'M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z',
sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q3 4 0 8m3-11q5 7 0 14',silent:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
gear:'M10 2h4l.7 2.8 2.3 1L19.4 5l2 3-1.7 2.4v3.2l1.7 2.4-2 3-2.4-.8-2.3 1L14 22h-4l-.7-2.8-2.3-1-2.4.8-2-3 1.7-2.4v-3.2L2.6 8l2-3 2.4.8 2.3-1ZM15.5 12A3.5 3.5 0 1 1 8.5 12a3.5 3.5 0 1 1 7 0',
wide:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',close:'M5 5l14 14 M5 19 19 5',map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',
Top:'M3 17V3h15l-4 4H7v6ZM9 21l4-4h4v-4l4-4v12ZM10 14l4-4',
Jungle:'M11 22q1-9-8-19 10 5 11 14L21 6q0 11-10 16ZM4 12l4 8-6-5M14 9l3-7',
Mid:'M3 3h10L9 7H7v2l-4 4ZM21 21H11l4-4h2v-2l4-4ZM3 18 18 3h3v3L6 21H3z',
Carry:'M12 2 3 12l9 10 9-10ZM12 7l4 5-4 5-4-5ZM1 12h4m14 0h4',Support:'M12 3l3 5-3 5-3-5ZM2 6l5 2 3 6-6-3zm20 0-5 2-3 6 6-3zM12 14v8l-3-5 3-3 3 3-3 5',
bag:'M4 7h16l1 14H3zM8 9V6a4 4 0 0 1 8 0v3M9 14l3 3 3-3',
pause:'M7 4h3v16H7zM14 4h3v16h-3z',recall:'M3 9a9 9 0 1 1 1 9M3 3v6h6M12 7l3 5-3 5-3-5Z',
score:'M3 4h18v16H3ZM3 9h18M3 14h18M11 4v16',
coin:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 7l4 5-4 5-4-5Z'}
export const icon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[n]||paths.Mid}"/></svg>`
const glyph={
wave:'M6 49C31 55 24 6 49 15Q61 18 52 32C56 18 42 17 42 27C40 36 51 40 61 38Q54 52 31 47Q48 54 56 46Q44 62 21 51ZM11 38C25 36 20 11 43 9Q29 13 26 27Q23 38 11 38',
brush:'M10 51C24 51 15 28 30 30L38 37Q35 51 10 51M32 27L38 20 46 28 40 35ZM40 19Q59 -1 55 12L47 25ZM12 43Q0 34 18 19Q7 34 16 36M43 43Q50 41 57 33Q53 46 38 49Z',
dash:'M4 43 25 31 14 30 52 9 31 29 44 27 21 43ZM10 52 47 34 34 47 51 42 25 55ZM7 34 18 22 40 15Z',
roll:'M5 46C14 48 27 45 39 34L29 33C19 33 19 14 31 10C42 8 56 13 54 29C52 53 26 63 5 46ZM33 29Q25 21 35 16Q51 14 48 31Q37 40 35 27Q39 33 42 28Q43 19 35 22ZM6 39 21 33 15 41Z',
drop:'M33 6C34 15 53 31 49 42A18 18 0 0 1 15 38C15 27 28 21 33 6ZM30 24C15 32 21 49 32 47Q21 39 30 24M48 12l5 10 6 4-7 4-5-6 4-2Z',
clock:'M35 8A24 24 0 1 1 10 23L5 8 24 14 15 21A19 19 0 1 0 35 13ZM30 17 35 33 49 39 29 37Z',
bolt:'M38 6 8 35 29 32 15 58 57 21 36 24 48 6ZM5 21 23 16 16 25ZM42 43 60 37 51 47Z',
pen:'M8 55Q22 35 23 20L33 24 31 14Q42 5 58 6L51 26 37 31 51 31Q38 45 24 43L43 21 17 45 13 55Z',
wolf:'M12 50 17 33 5 19 23 22 22 6 36 18 43 16 48 29 60 32 51 43 35 41 23 57 26 42ZM34 24 42 32 45 29ZM19 34 24 39 31 20Z',
wall:'M8 50 8 13 15 16 15 23 20 25 20 19 28 22 28 31 36 31 36 22 44 19 44 25 49 23 49 16 56 13 56 50 38 54 38 40 32 36 26 40 26 54ZM27 21 32 6 37 21 32 28Z',
book:'M4 14Q17 10 30 20V54Q17 43 4 47ZM60 14Q47 10 34 20V54Q47 43 60 47ZM12 22 12 26 25 30 25 27ZM41 34 41 38 54 33 54 29Z',
rain:'M10 31 28 7 17 34 5 46ZM36 6 30 32 18 53Q7 46 36 6ZM33 58 43 30 60 9 48 37ZM47 14 40 31 36 29Z',
umbrella:'M9 39Q5 11 33 12L37 5 40 13Q60 20 55 42L47 35 39 38 29 31 21 36ZM32 36 26 53Q17 62 16 45Q20 53 23 48L27 35Z',
shield:'M32 5 53 16Q54 46 32 57Q10 46 11 16ZM17 20Q18 38 32 49Q46 38 47 20L32 12ZM32 18 36 29 44 30 36 34 32 44 28 34 20 30 28 29Z',
ring:'M7 32A25 25 0 1 1 57 32 25 25 0 1 1 7 32ZM19 32A13 13 0 1 0 45 32 13 13 0 1 0 19 32ZM31 9H35V16H31ZM31 48H35V56H31ZM9 30H16V35H9ZM48 30H56V35H48Z',
paw:'M14 46Q11 38 27 29Q33 22 44 34Q64 54 37 50Q31 47 22 53Q17 55 14 46ZM19 10Q14 28 25 26Q34 24 19 10ZM41 6Q22 23 37 24Q47 26 41 6ZM6 23Q24 33 14 36Q5 23 6 23ZM56 17Q38 26 49 32Q59 35 56 17Z',
tv:'M8 17 28 17 16 6 32 15 46 4 38 17H56V49H8ZM13 22V44H51V22ZM17 33 26 34 32 25 37 33 49 30 36 41 32 32 28 39Z',
pin:'M7 57 40 13C52 -3 67 11 46 25ZM42 21Q59 13 52 10ZM9 22Q24 0 39 9L34 13Q22 7 9 22ZM28 50Q61 52 56 22Q65 52 28 55Z',
gem:'M4 24 20 9H46L60 24 32 56ZM12 24L23 25 28 13H23ZM29 25H42L34 13ZM17 30 29 45 24 30ZM41 30 34 47 50 30Z',
star:'M32 2 39 25 62 32 39 39 32 62 25 39 2 32 25 25ZM12 11 28 20 19 25ZM43 44 56 55 39 48Z',
bell:'M9 45C25 40 6 17 27 13L32 6 37 13C56 16 41 38 55 45L56 48H8ZM30 18Q21 19 23 34ZM25 51Q32 64 40 51Z'
}
let id=0
const sets={Smudge:'drop brush dash roll',April:'drop rain umbrella wave',Slice:'clock ring dash bolt',Paige:'pen wolf wall book',Ducky:'shield ring wave star',Fen:'shield paw bolt wolf',Skip:'tv bolt dash clock',Tess:'ring pin dash star',Toll:'drop shield bell ring',Vitra:'star gem clock bolt'}
export function spellIcon(h,key){
const i=['passive','q','e','r'].indexOf(key),uid='s'+(++id),g=sets[h.name]?.split(' ')[i]||['star','bolt','dash','gem'][i]||'brush',c=h.name==='Smudge'?['#3c87ae','#1589ee','#19c7ed','#4856e8'][i]:[h.color,h.color,'#36c6ff',h.color][i]
return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="${uid}" fx=".38" fy=".73" r=".74"><stop stop-color="${c}"/><stop offset=".5" stop-color="${c}" stop-opacity=".58"/><stop offset="1" stop-color="#071224"/></radialGradient><linearGradient id="${uid}f" x2="0.18" y2="1"><stop stop-color="#fff4bb"/><stop offset=".4" stop-color="#fff"/><stop offset=".9" stop-color="${c}"/></linearGradient></defs>
<circle cx="32" cy="32" r="32" fill="#061425"/><circle cx="32" cy="32" r="31" fill="url(#${uid})"/><path d="M-2 37L60 7 10 37 70 25 10 56 37 35-5 50Z" fill="${c}" opacity=".55"/><path fill-rule="evenodd" d="${glyph[g]}" fill="url(#${uid}f)" stroke="#ebfeff" stroke-width=".85" transform="translate(3 3) scale(.9)"/><path d="M16 9L18 16 24 17 18 18 17 24 15 18 10 17 15 16ZM50 39L52 44 57 45 52 46 51 50 49 46 45 45 49 44Z" fill="white"/></svg>`
}
