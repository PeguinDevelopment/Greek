<script lang="ts">
  import { ICONS, type IconName } from '../icons';

  let { name, cls = '' }: { name: IconName; cls?: string } = $props();
</script>

<svg class="ic {cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  {@html ICONS[name]}
</svg>
