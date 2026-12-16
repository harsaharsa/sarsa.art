// Forward only known poem titles. The new navigation uses ordinary fragment links.
function followPoem() {
  const title = location.hash.slice(1)
  if (["a-burning-sensation","a-familiar-scene","cardiopulmonary-resuscitation","cinderella-time","desert-queen-unchained","dietary-restrictions","how-you-can-meet-your-mother","i-have-hunted-for-her","litany-for-the-body","mi-amore","my-biggest-fear","neon-butterfly","new-apartment-smell","on-autonomy","on-the-divine-feminine","on-the-divine-masculine","reflections","sunday-service","sweet-was-yesterday","sympathy-for-myself","thats-me-in-the-corner","the-cloakroom","the-rave","thermonuclear-reaction","twinkle-twinkle"].includes(title)) location.replace('https://poetry.sarsa.art/#' + title)
}
followPoem()
window.addEventListener('hashchange', followPoem)
