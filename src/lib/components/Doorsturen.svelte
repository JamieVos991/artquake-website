<script>
  import { onMount } from "svelte";

  // kleine pagina die meteen doorstuurt naar `doel` (oude links van de site)
  let { doel } = $props();

  // meteen door, zonder deze pagina in de geschiedenis te laten staan
  onMount(() => location.replace(doel));
</script>

<svelte:head>
  <meta http-equiv="refresh" content="0;url={doel}" />
  <meta name="robots" content="noindex" />
</svelte:head>

<p class="doorsturen">Deze pagina is verhuisd. <a href={doel} data-sveltekit-reload>Ga verder</a></p>

<style>
  .doorsturen {
    padding: 120px 20px;
    text-align: center;
    font: 400 16px/1.6 var(--font-mono);
  }
</style>
