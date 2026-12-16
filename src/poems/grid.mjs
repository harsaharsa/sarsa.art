// Each row spans four columns on wide screens. Only "wide" spacers
// disappear on narrower screens. File order is also the reading order.
const space=(span,mode='')=>({span,mode,kind:'space',bg:mode.startsWith('#')?mode:''})
const poem=(slug,bg,span,lang='en')=>({span,slug,bg,lang,kind:'poem'})
const photo=(asset,span)=>({span,asset,kind:'photo'})
export const rows=[
  [space(2, "cover"), space(2, "wide")],
  [space(2, "wide"), photo("muscles", 2)],
  [space(2, "wide"), poem("a-burning-sensation", "#fff", 2)],
  [space(1, "wide"), photo("cowboy", 1), space(1, "wide"), poem("litany-for-the-body", "#A1A8FF", 1)],
  [space(1, "wide"), poem("twinkle-twinkle", "#FFD700", 1), space(1, "#000"), space(1, "wide")],
  [space(1, "#000"), poem("sympathy-for-myself", "#A1A8FF", 1), space(2, "wide")],
  [space(2, "wide"), poem("how-you-can-meet-your-mother", "#F7F6EB", 1), space(1)],
  [space(2, "wide"), poem("on-the-divine-feminine", "#fff", 1), poem("on-the-divine-masculine", "#000", 1)],
  [space(1, "wide"), poem("neon-butterfly", "#F7F6EB", 1), space(1), space(1, "wide")],
  [space(1), poem("reflections", "#FFD700", 1), space(2, "wide")],
  [space(2, "wide"), poem("buffering", "#000", 2)],
  [space(1, "wide"), poem("desert-queen-unchained", "#A1A8FF", 2), space(1, "wide")],
  [poem("cinderella-time", "#FFD700", 1), photo("sploosh", 3)],
  [photo("peacock", 2), poem("cardiopulmonary-resuscitation", "#F7F6EB", 1), space(1)],
  [poem("sunday-service", "#000", 2), space(2, "wide")],
  [photo("holy", 2), poem("thats-me-in-the-corner", "#000", 2)],
  [space(1, "wide"), poem("a-familiar-scene", "#A1A8FF", 1), space(2, "#FFD700")],
  [space(2, "wide"), poem("the-rave", "#FFD700", 1), space(1, "wide")],
  [space(1, "wide"), poem("the-cloakroom", "#F7F6EB", 2), space(1, "wide")],
  [poem("new-apartment-smell", "#F7F6EB", 2), photo("wistful", 2)],
  [space(2, "wide"), space(1, "#FFD700"), poem("on-autonomy", "#000", 1)],
  [poem("henkilokohtainen-kansalliseetos", "#A1A8FF", 2, "fi"), space(2, "wide")],
  [space(1, "wide"), photo("stare", 2), poem("my-biggest-fear", "#F7F6EB", 1)],
  [space(1, "wide"), poem("thermonuclear-reaction", "#FFD700", 1), photo("sad", 2)],
  [poem("mi-amore", "#000", 1), space(1, "#000"), space(2, "wide")],
  [space(2, "wide"), poem("dietary-restrictions", "#000", 1), space(1, "#000")],
  [space(2, "wide"), poem("i-have-hunted-for-her", "#A1A8FF", 2)],
  [poem("sweet-was-yesterday", "#FFD700", 1), space(3, "wide")],
]
