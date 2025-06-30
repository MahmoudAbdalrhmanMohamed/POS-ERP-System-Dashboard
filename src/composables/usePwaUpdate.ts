// src/composables/usePwaUpdate.ts
import { useRegisterSW } from "virtual:pwa-register/vue";
import { ref } from "vue";

export function usePwaUpdatePrompt() {
  const needRefresh = ref(false);
  const updateServiceWorker = ref<() => void>(() => {});

  const { needRefresh: refresh, updateServiceWorker: updateSW } = useRegisterSW(
    {
      onRegistered(r) {
        console.log("SW registered", r);
      },
      onRegisterError(error) {
        console.error("SW registration error", error);
      },
      onNeedRefresh() {
        needRefresh.value = true;
      },
    },
  );

  needRefresh.value = refresh.value;
  updateServiceWorker.value = updateSW;

  return {
    needRefresh,
    updateServiceWorker,
  };
}
