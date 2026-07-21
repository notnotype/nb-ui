<script setup lang="ts">
import {onMounted} from "vue";
import {applyNbTheme, defaultDarkTheme} from "../../src/theme";

onMounted(() => {
    applyNbTheme(document.body, defaultDarkTheme);
});
</script>

<template>
    <NuxtPage />
    <NotificationViewport />
</template>
