// src/mixins/onlineStatus.js
export default {
  data() {
    return {
      isOnline: navigator.onLine,
    };
  },
  created() {
    window.addEventListener("online", this.updateOnlineStatus);
    window.addEventListener("offline", this.updateOnlineStatus);
    this.$store.commit("SET_ONLINE_STATUS", this.isOnline);
  },
  beforeUnmount() {
    window.removeEventListener("online", this.updateOnlineStatus);
    window.removeEventListener("offline", this.updateOnlineStatus);
  },
  methods: {
    updateOnlineStatus() {
      this.isOnline = navigator.onLine;
      this.$store.commit("SET_ONLINE_STATUS", this.isOnline);

      // Attempt to sync when coming back online
      if (this.isOnline) {
        this.$store.dispatch("syncEvents");
      }
    },
  },
};
