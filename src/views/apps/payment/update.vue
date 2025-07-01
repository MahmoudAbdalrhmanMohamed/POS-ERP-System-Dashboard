<template>
  <div v-if="!loading">
    <!-- Client Search Section -->
    <div class="fv-row mb-5">
      <label class="form-label fs-6 fw-bold text-gray-900">
        {{ $t("searchClient") }}
      </label>

      <el-select
        v-model="selectedClient"
        :placeholder="$t('searchForClient')"
        remote
        filterable
        clearable
        reserve-keyword
        :remote-method="onSearchInput"
        :loading="searchLoading"
        class="w-full"
      >
        <el-option
          v-for="item in clients"
          :key="item.id"
          :label="`${item.username} (${item.phone})`"
          :value="item.id"
        >
          <div class="flex items-center">
            <span class="font-medium">{{ item.username }}</span>
            <span class="ml-2 text-gray-500">{{ item.phone }}</span>
          </div>
        </el-option>
      </el-select>
    </div>

    <!-- Payment Information -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
      <!-- Client ID (hidden) -->
      <el-input v-model.number="paymentData.client_id" type="hidden" />

      <!-- Amount -->
      <div class="fv-row">
        <label class="form-label fs-6 fw-bold text-gray-900 required">
          {{ $t("amount") }}
        </label>
        <el-input
          v-model.number="paymentData.amount"
          :placeholder="$t('enterAmount')"
          type="number"
          step="0.01"
          min="0"
          class="w-full"
          :class="{ 'is-invalid': errors.amount }"
        >
          <template #append>
            <span class="text-gray-500">{{ $t("currency") }}</span>
          </template>
        </el-input>
        <div v-if="errors.amount" class="text-red-500 text-sm mt-1">
          {{ errors.amount }}
        </div>
      </div>

      <!-- Payment Method -->
      <div class="fv-row">
        <label class="form-label fs-6 fw-bold text-gray-900 required">
          {{ $t("paymentMethod") }}
        </label>
        <el-select
          v-model="paymentData.payment_method"
          :placeholder="$t('selectPaymentMethod')"
          class="w-full"
          :class="{ 'is-invalid': errors.payment_method }"
        >
          <el-option
            v-for="method in paymentMethods"
            :key="method.value"
            :label="method.label"
            :value="method.value"
          />
        </el-select>
        <div v-if="errors.payment_method" class="text-red-500 text-sm mt-1">
          {{ errors.payment_method }}
        </div>
      </div>

      <!-- Payment Date -->
      <div class="fv-row">
        <label class="form-label fs-6 fw-bold text-gray-900 required">
          {{ $t("paymentDate") }}
        </label>
        <el-date-picker
          v-model="paymentData.payment_date"
          type="date"
          :placeholder="$t('selectDate')"
          class="w-full"
          :class="{ 'is-invalid': errors.payment_date }"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          :disabled-date="disabledFutureDates"
        />
        <div v-if="errors.payment_date" class="text-red-500 text-sm mt-1">
          {{ errors.payment_date }}
        </div>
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
          maxlength="255"
          show-word-limit
        />
      </div>
    </div>

    <!-- Client Balance Information -->
    <div v-if="clientBalance !== null" class="mb-10 p-4 bg-gray-50 rounded-lg">
      <h3 class="text-lg font-semibold mb-2">{{ $t("clientBalance") }}</h3>
      <p :class="clientBalance >= 0 ? 'text-green-600' : 'text-red-600'">
        {{ clientBalance }}
      </p>
    </div>

    <!-- Action Buttons -->
    <div class="flex flex-col md:flex-row gap-4 justify-center">
      <!-- Submit Button -->
      <el-button
        type="primary"
        :loading="submitting"
        class="w-full md:w-auto mb-5"
        size="large"
        @click="validateAndSubmit"
      >
        {{ $t("submitPayment") }}
      </el-button>

      <!-- Cancel Button -->
      <el-button
        type="default"
        class="w-full md:w-auto mb-5"
        size="large"
        @click="
          resetForm();
          router.push({ name: 'apps-payments-all' });
        "
      >
        {{ $t("cancel") }}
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
import { ref, reactive, computed, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import Swal from "sweetalert2";
import {
  ElButton,
  ElDatePicker,
  ElInput,
  ElSelect,
  ElOption,
} from "element-plus";
import { Loading } from "@element-plus/icons-vue";
import { useRoute, useRouter } from "vue-router";

// Localization
const { t } = useI18n();

// Router and Route
const router = useRouter();
const route = useRoute();

// Loading and submitting states
const loading = ref(false);
const submitting = ref(false);
const searchLoading = ref(false);

// Client data
const selectedClient = ref(null);
const clients = ref([]);
const clientBalance = ref(null);

// Payment methods options
const paymentMethods = ref([
  { value: "cash", label: t("cash") },
  { value: "credit_card", label: t("creditCard") },
  { value: "bank_transfer", label: t("bankTransfer") },
  { value: "check", label: t("check") },
  { value: "other", label: t("other") },
]);

// Form errors
const errors = reactive({
  client_id: "",
  amount: "",
  payment_method: "",
  payment_date: "",
});

// Payment data model
const paymentData = reactive({
  client_id: "",
  amount: "",
  payment_method: "",
  payment_date: new Date().toISOString().split("T")[0],
  notes: "",
});

// Disable future dates in date picker
const disabledFutureDates = (time) => {
  return time.getTime() > Date.now();
};

// Search clients remotely when input changes
const onSearchInput = async (query) => {
  searchLoading.value = true;
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clients/?search=${query}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();
    if (response.ok && data?.status) {
      clients.value = data.data.data;
    } else {
      clients.value = [];
    }
  } catch (error) {
    console.error("Search error:", error);
    clients.value = [];
  } finally {
    searchLoading.value = false;
  }
};

// Form validation
const validateForm = () => {
  let isValid = true;

  // Reset errors
  Object.keys(errors).forEach((key) => (errors[key] = ""));

  if (!paymentData.client_id) {
    errors.client_id = t("clientRequired");
    isValid = false;
  }

  if (!paymentData.amount || paymentData.amount <= 0) {
    errors.amount = t("validAmountRequired");
    isValid = false;
  }

  if (!paymentData.payment_method) {
    errors.payment_method = t("paymentMethodRequired");
    isValid = false;
  }

  if (!paymentData.payment_date) {
    errors.payment_date = t("paymentDateRequired");
    isValid = false;
  }

  return isValid;
};

// Submit payment
const onSubmitPayment = async () => {
  submitting.value = true;

  try {
    const payload = {
      client_id: paymentData.client_id,
      amount: Number(paymentData.amount),
      payment_method: paymentData.payment_method,
      payment_date: paymentData.payment_date,
      notes: paymentData.notes,
    };

    const data = await offlineFetch({
      url: `${import.meta.env.VITE_APP_API_URL_NEW}/payments/${route.params.id}`,
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify(payload),
    });

    if (navigator.onLine) {
      resetForm();
      router.push({ name: "apps-payments-all" });
    }

    // const response = await fetch(
    //   `${import.meta.env.VITE_APP_API_URL_NEW}/payments/${route.params.id}`,
    //   {
    //     method: "PUT",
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

    //   resetForm();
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

// Validate and submit
const validateAndSubmit = () => {
  if (validateForm()) {
    onSubmitPayment();
  }
};

// Reset form
const resetForm = () => {
  selectedClient.value = null;
  clientBalance.value = null;
  paymentData.client_id = "";
  paymentData.amount = "";
  paymentData.payment_method = "";
  paymentData.notes = "";
  paymentData.payment_date = new Date().toISOString().split("T")[0];
  Object.keys(errors).forEach((key) => (errors[key] = ""));
};
onMounted(async () => {
  const response = await fetch(
    `${import.meta.env.VITE_APP_API_URL_NEW}/payments/${route.params.id}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
    },
  );
  const data = await response.json();

  paymentData.client_id = data.data.client.id;
  paymentData.amount = data.data.amount;
  paymentData.payment_method = data.data.payment_method;
  paymentData.payment_date = new Date(data.data.payment_date)
    .toISOString()
    .split("T")[0];
  paymentData.notes = data.data.notes;
  clients.value = [data.data.client];
  selectedClient.value = data.data.client.id;
});
</script>

<style scoped>
.el-input,
.el-select,
.el-date-picker {
  width: 100%;
}

.required:after {
  content: " *";
  color: red;
}

.is-invalid {
  border-color: #f56c6c;
}

.balance-positive {
  color: #67c23a;
}

.balance-negative {
  color: #f56c6c;
}
</style>
