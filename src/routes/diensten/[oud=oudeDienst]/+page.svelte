<script>
  import Doorsturen from "$lib/components/Doorsturen.svelte";

  let { data } = $props();
</script>

<Doorsturen doel={data.doel} />
