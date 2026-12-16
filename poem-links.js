function followPoem(){
  const slug=location.hash.slice(1)
  if(["a-burning-sensation","litany-for-the-body","twinkle-twinkle","sympathy-for-myself","how-you-can-meet-your-mother","on-the-divine-feminine","on-the-divine-masculine","neon-butterfly","reflections","buffering","desert-queen-unchained","cinderella-time","cardiopulmonary-resuscitation","sunday-service","thats-me-in-the-corner","a-familiar-scene","the-rave","the-cloakroom","new-apartment-smell","on-autonomy","henkilokohtainen-kansalliseetos","my-biggest-fear","thermonuclear-reaction","mi-amore","dietary-restrictions","i-have-hunted-for-her","sweet-was-yesterday"].includes(slug))location.replace('https://poetry.sarsa.art/#'+slug)
}
followPoem()
window.addEventListener('hashchange',followPoem)
