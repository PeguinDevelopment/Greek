<script lang="ts">
  let { value, label = '' }: { value: number; label?: string } = $props();
</script>

<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(value)}>
  <div class="bar"><div style="width:{Math.max(0, Math.min(100, value))}%"></div></div>
  {#if label}<span>{label}</span>{/if}
</div>
