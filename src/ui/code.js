// «Έχω κωδικό»: one line, in the menu and in the queue, that opens into a field.

/** onCode(text) says what is wrong with it, or nothing when it was good. */
export function codeForm(onCode) {
  const e = document.createElement('details');
  e.className = 'code';
  e.innerHTML = `<summary>Έχω κωδικό</summary><form><input name="code" aria-label="Ο κωδικός σας" placeholder="ΧΧΧΧ-ΧΧΧΧ" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="20" required><button>Μπείτε</button><p class="wrong" role="status"></p></form>`;
  const f = e.querySelector('form'), field = f.querySelector('input'), b = f.querySelector('button'), says = f.querySelector('p');
  e.ontoggle = () => e.open && field.focus({ preventScroll: true });
  field.oninput = () => (says.textContent = '');
  for (const t of ['keydown', 'keyup']) f.addEventListener(t, (k) => k.stopPropagation()); // letters, and not the wheel
  f.onsubmit = async (s) => {
    s.preventDefault();
    b.disabled = true;
    says.textContent = 'Το ψάχνουμε…'; // in the menu this can take as long as the map
    const wrong = await onCode(field.value);
    b.disabled = false;
    says.textContent = wrong || '';
    if (!wrong) return (field.value = ''), (e.open = false);
    field.select();
  };
  return e;
}
