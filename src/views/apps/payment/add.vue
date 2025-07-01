<template>
  <div v-if="!loading">
    <!-- Client Search Section -->
    <div class="fv-row mb-5">
      <label class="form-label fs-6 fw-bold text-gray-900">
        {{ $t("searchClient") }}
      </label>

      <el-select
        v-model="searchTerm"
        :placeholder="$t('searchForClient')"
        remote
        filterable
        reserve-keyword
        :remote-method="onSearchInput"
        :loading="searchLoading"
        class="w-full"
      >
        <el-option
          v-for="item in clients"
          :key="item.id"
          :label="`${item.username} ${item.phone}`"
          :value="item"
        />
      </el-select>
    </div>

    <!-- Payment Information -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
      <!-- Client ID (hidden) -->
      <el-input v-model.number="paymentData.client_id" type="hidden" />

      <!-- Amount -->
      <div class="fv-row">
        <label class="form-label fs-6 fw-bold text-gray-900">
          {{ $t("amount") }}
        </label>
        <el-input
          v-model.number="paymentData.amount"
          :placeholder="$t('enterAmount')"
          type="number"
          step="0.01"
          class="w-full"
        >
          <template #append>
            <span class="text-gray-500">{{ $t("currency") }}</span>
          </template>
        </el-input>
      </div>

      <!-- Payment Method -->
      <div class="fv-row">
        <label class="form-label fs-6 fw-bold text-gray-900">
          {{ $t("paymentMethod") }}
        </label>
        <el-input
          v-model="paymentData.payment_method"
          :placeholder="$t('enterPaymentMethod')"
          class="w-full"
        />
      </div>

      <!-- Payment Date -->
      <div class="fv-row">
        <label class="form-label fs-6 fw-bold text-gray-900">
          {{ $t("paymentDate") }}
        </label>
        <el-date-picker
          v-model="paymentData.payment_date"
          type="date"
          :placeholder="$t('selectDate')"
          class="w-full"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
        />
      </div>

      <!-- Notes -->
      <div class="fv-row md:col-span-2">
        <label class="form-label fs-6 fw-bold text-gray-900">
          {{ $t("notes") }}
        </label>
        <el-input
          v-model="paymentData.notes"
          type="textarea"
          :rows="3"
          :placeholder="$t('optionalNotes')"
        />
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex flex-col md:flex-row gap-4 justify-center">
      <!-- Submit Button -->
      <el-button
        type="primary"
        native-type="submit"
        :loading="submitting"
        class="w-full md:w-auto mb-5"
        size="large"
        @click="onSubmitPayment"
      >
        {{ $t("submitPayment") }}
      </el-button>
    </div>
  </div>

  <!-- Loading State -->
  <div v-else class="w-full h-screen grid place-items-center">
    <el-icon class="is-loading" style="font-size: 50px">
      <Loading />
    </el-icon>
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { useI18n } from "vue-i18n";
import Swal from "sweetalert2";
import { ElButton, ElDatePicker, ElInput } from "element-plus";
import { Loading } from "@element-plus/icons-vue";
import { useRoute, useRouter } from "vue-router";
import { offlineFetch } from "@/utils/offlineFetchQueue.js";

// Localization
const { t } = useI18n();

// Loading and submitting states
const loading = ref(false);
const submitting = ref(false);
const searchLoading = ref(false);

// Search term and selected client
const searchTerm = ref();
const selectedClient = ref(null);
const clients = ref([]);

// Payment data model
const paymentData = reactive({
  client_id: "",
  amount: "",
  payment_method: "",
  payment_date: new Date().toISOString().split("T")[0],
  notes: "",
});

// Search clients remotely when input changes
const onSearchInput = async (q) => {
  searchLoading.value = true;
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clients/?search=${q}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();
    if (response.ok && data?.status && data.data.data.length) {
      clients.value = data.data.data;
      searchLoading.value = false;
    } else {
      clients.value = [];
      searchLoading.value = false;
    }
  } catch (error) {
    console.error("Search error:", error);
    clients.value = [];
    searchLoading.value = false;
  }
  searchLoading.value = false;
};

const router = useRouter();

// Submit payment
const onSubmitPayment = async () => {
  submitting.value = true;
  try {
    const payload = {
      client_id: searchTerm.value.id,
      amount: paymentData.amount,
      payment_method: paymentData.payment_method,
      payment_date: paymentData.payment_date,
      notes: paymentData.notes,
    };

    const data = await offlineFetch({
      url: `${import.meta.env.VITE_APP_API_URL_NEW}/payments`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify(payload),
    });

    if (navigator.onLine) {
      selectedClient.value = null;
      paymentData.amount = "";
      paymentData.payment_method = "";
      paymentData.notes = "";
      paymentData.payment_date = new Date().toISOString().split("T")[0];
      router.push({ name: "apps-payments-all" });
    }

    // const response = await fetch(
    //   `${import.meta.env.VITE_APP_API_URL_NEW}/payments`,
    //   {
    //     method: "POST",
    //     headers: {
    //       "Content-Type": "application/json",
    //       Authorization: `Bearer ${localStorage.getItem("authToken")}`,
    //     },
    //     body: JSON.stringify(payload),
    //   },
    // );

    // const data = await response.json();
    // if (response.ok && data?.status) {
    //   await Swal.fire({
    //     title: t("success"),
    //     text: data.message || t("paymentAddedSuccessfully"),
    //     icon: "success",
    //     confirmButtonText: t("ok"),
    //   });

    //   // Reset form
    //   selectedClient.value = null;
    //   paymentData.amount = "";
    //   paymentData.payment_method = "";
    //   paymentData.notes = "";
    //   paymentData.payment_date = new Date().toISOString().split("T")[0];
    //   router.push({ name: "apps-payments-all" });
    // } else {
    //   throw new Error(data?.message || t("paymentFailed"));
    // }
  } catch (error) {
    Swal.fire({
      title: t("error"),
      text: error.message,
      icon: "error",
      confirmButtonText: t("tryAgain"),
    });
  } finally {
    submitting.value = false;
  }
};
</script>

<style scoped>
.el-input {
  width: 100%;
}
.client-search-results {
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid #ddd;
  border-top: none;
  position: absolute;
  background-color: white;
  width: 100%;
  z-index: 100;
}
.client-search-results li {
  cursor: pointer;
}
.client-search-results li:hover {
  background-color: #f5f5f5;
}
</style>
