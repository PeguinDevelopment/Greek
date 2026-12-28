<script lang="ts">
  import { alphabetLessons } from '../../content';
  import { itemId } from '../../domain/model';
  import { app } from '../../stores/app.svelte';
  import { router } from '../../stores/router.svelte';
  import Icon from '../components/Icon.svelte';
  import Koukos from '../components/Koukos.svelte';

  function start(path: string, knowsAlphabet = false) {
    if (knowsAlphabet) {
      // Selbsteinschätzung: Alphabet-Lektionen gelten als per Test erledigt, Buchstaben kommen trotzdem ab und zu
      for (const l of alphabetLessons) app.completeLesson(l.id, 'test', l.letters.map((id) => itemId('letter', id)));
    }
    app.finishOnboarding();
    router.go(path, { replace: true });
  }
</script>

<div class="app">
  <main class="scroll">
    <div class="welcome">
      <Koukos mood="wave" size={120} force />
      <div class="bubble" style="margin-left:7px">Γεια σου! Ich bin <b>Koukos</b> und begleite dich beim Griechischlernen.</div>
      <h1>So funktioniert's</h1>
      <ul>
        <li><Icon name="book" /><span><b>Echte Sätze statt Vokabellisten.</b> Jeden Tag ein paar neue Wörter, immer in Sätzen, die du schon fast verstehst.</span></li>
        <li><Icon name="refresh" /><span><b>Wiederholen passiert nebenbei.</b> Alte Wörter tauchen in neuen Sätzen wieder auf – genau dann, wenn du sie sonst vergessen würdest.</span></li>
        <li><Icon name="ear" /><span><b>Hören und Sprechen zuerst.</b> Verstanden werden ist wichtiger als perfekt sein.</span></li>
        <li><Icon name="grid" /><span><b>Du entscheidest.</b> Alphabet, Grammatik, Laute und mehr sind eigene Bereiche – die App empfiehlt, du wählst.</span></li>
      </ul>
      <button class="btn primary big" onclick={() => start('/area/alphabet')}>Mit dem Alphabet starten <Icon name="arrow" /></button>
      <button class="btn ghost" onclick={() => start('/', true)}>Ich kann die Buchstaben schon</button>
    </div>
  </main>
</div>
