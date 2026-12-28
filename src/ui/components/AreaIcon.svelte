<script lang="ts">
  import type { AreaInfo } from '../areas';
  import Icon from './Icon.svelte';

  let { area }: { area: AreaInfo } = $props();
</script>

<span class="ai {area.cls}">
  {#if area.icon === 'alpha'}Αα{:else}<Icon name={area.icon} />{/if}
</span>
