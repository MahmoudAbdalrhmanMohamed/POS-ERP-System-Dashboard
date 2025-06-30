// src/store/index.js
import { createStore } from "vuex";
import createPersistedState from "vuex-persistedstate";
import localforage from "localforage";

export default createStore({
  state: {
    events: [],
    unsyncedEvents: [],
    isOnline: navigator.onLine,
  },
  mutations: {
    ADD_EVENT(state, event) {
      state.events.push(event);
    },
    ADD_UNSYNCED_EVENT(state, event) {
      state.unsyncedEvents.push(event);
    },
    CLEAR_UNSYNCED_EVENTS(state) {
      state.unsyncedEvents = [];
    },
    SET_ONLINE_STATUS(state, status) {
      state.isOnline = status;
    },
  },
  actions: {
    async addEvent({ commit, state }, event) {
      const timestamp = new Date().toISOString();
      const eventWithTimestamp = { ...event, timestamp };

      commit("ADD_EVENT", eventWithTimestamp);

      if (state.isOnline) {
        try {
          await this.$api.post("/events", eventWithTimestamp);
        } catch (error) {
          commit("ADD_UNSYNCED_EVENT", eventWithTimestamp);
        }
      } else {
        commit("ADD_UNSYNCED_EVENT", eventWithTimestamp);
      }
    },
    async syncEvents({ commit, state }) {
      if (state.unsyncedEvents.length > 0 && state.isOnline) {
        try {
          await Promise.all(
            state.unsyncedEvents.map((event) =>
              this.$api.post("/events", event),
            ),
          );
          commit("CLEAR_UNSYNCED_EVENTS");
        } catch (error) {
          console.error("Failed to sync events:", error);
        }
      }
    },
    startSyncInterval({ dispatch }) {
      setInterval(() => {
        dispatch("syncEvents");
      }, 30000); // Try every 30 seconds
    },
  },
  created() {
    this.$store.dispatch("startSyncInterval");
  },
  plugins: [
    createPersistedState({
      storage: {
        getItem: (key) => localforage.getItem(key),
        setItem: (key, value) => localforage.setItem(key, value),
        removeItem: (key) => localforage.removeItem(key),
      },
    }),
  ],
});
