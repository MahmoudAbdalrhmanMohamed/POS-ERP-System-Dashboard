<template>
  <div v-if="!loading">
    <!-- Client Search Form -->
    <VForm
      v-if="!clientFound && !showAddForm"
      class="form w-full"
      id="kt_search_client_form"
      @submit="onSearchClient"
    >
      <!-- Heading -->
      <div class="text-center mb-10">
        <h1 class="text-gray-900 mb-3 text-xl md:text-3xl">
          {{ $t("searchClient") }}
        </h1>
      </div>

      <!-- Search Field -->
      <div class="fv-row mb-10">
        <label class="form-label fs-6 fw-bold text-gray-900">{{
          $t("phoneNumber")
        }}</label>
        <Field
          name="searchPhone"
          v-model="searchPhone"
          class="form-control form-control-lg form-control-solid"
          type="tel"
          autocomplete="off"
          :rules="phoneValidation"
        />
        <div class="fv-plugins-message-container">
          <div class="fv-help-block">
            <ErrorMessage name="searchPhone" />
          </div>
        </div>
      </div>

      <!-- Search Button -->
      <div class="text-center">
        <el-button
          type="primary"
          native-type="submit"
          id="kt_search_client_submit"
          class="w-100 mb-5"
          size="large"
        >
          <span class="indicator-label">{{ $t("search") }}</span>
          <span class="indicator-progress">
            {{ $t("searching") }}
            <i class="el-icon-loading"></i>
          </span>
        </el-button>
      </div>
    </VForm>

    <VForm
      v-if="showAddForm"
      class="form w-full"
      id="kt_add_client_form"
      @submit="onSubmitAdd"
      :validation-schema="addSchema"
    >
      <!-- Heading -->
      <div class="text-center mb-10">
        <h1 class="text-gray-900 mb-3 text-xl md:text-3xl">
          {{ $t("addNewClient") }}
        </h1>
        <p class="text-gray-500">{{ $t("clientNotFoundAddNew") }}</p>
      </div>

      <!-- Client Information -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
        <!-- Username -->
        <div class="fv-row">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("username")
          }}</label>
          <Field
            name="username"
            v-model="clientData.username"
            class="form-control form-control-lg form-control-solid"
            type="text"
            autocomplete="off"
          />
          <div class="fv-plugins-message-container">
            <div class="fv-help-block">
              <ErrorMessage name="username" />
            </div>
          </div>
        </div>

        <!-- Phone (pre-filled from search) -->
        <div class="fv-row">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("phone")
          }}</label>
          <Field
            name="phone"
            v-model="clientData.phone"
            class="form-control form-control-lg form-control-solid"
            type="tel"
            autocomplete="off"
            disabled
          />
          <div class="fv-plugins-message-container">
            <div class="fv-help-block">
              <ErrorMessage name="phone" />
            </div>
          </div>
        </div>

        <!-- Number of Orders -->
        <div class="fv-row">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("address")
          }}</label>
          <Field
            name="address"
            v-model="clientData.address"
            class="form-control form-control-lg form-control-solid"
            type="text"
          />
          <div class="fv-plugins-message-container">
            <div class="fv-help-block">
              <ErrorMessage name="address" />
            </div>
          </div>
        </div>

        <!-- City -->
        <div class="fv-row">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("city")
          }}</label>
          <Field name="city" v-model="clientData.city" class="hidden" />
          <el-select
            v-model="clientData.city"
            filterable
            remote
            reserve-keyword
            :placeholder="$t('Select city')"
            class="w-full mt-1"
            size="large"
          >
            <el-option
              v-for="city in egyptianCities"
              :key="city"
              :label="$t(city)"
              :value="$t(city)"
            />
          </el-select>
          <div class="fv-plugins-message-container">
            <div class="fv-help-block">
              <ErrorMessage name="city" />
            </div>
          </div>
        </div>
      </div>

      <!-- Submit Button -->
      <div class="text-center">
        <el-button
          type="primary"
          native-type="submit"
          ref="submitButton"
          id="kt_add_client_submit"
          class="w-100 mb-5"
          size="large"
        >
          <span class="indicator-label">{{ $t("addClient") }}</span>
          <span class="indicator-progress">
            {{ $t("pleaseWait") }}
            <i class="el-icon-loading"></i>
          </span>
        </el-button>
      </div>
    </VForm>
  </div>

  <div v-else class="w-full h-screen grid place-items-center">
    <el-icon class="is-loading" style="font-size: 50px">
      <Loading />
    </el-icon>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import Swal from "sweetalert2/dist/sweetalert2.js";
import { Field, Form as VForm, ErrorMessage } from "vee-validate";
import * as Yup from "yup";
import { useI18n } from "vue-i18n";
import { ElButton, ElIcon } from "element-plus";
import { Loading } from "@element-plus/icons-vue";
import { offlineFetch } from "@/utils/offlineFetchQueue.js";

const router = useRouter();
const route = useRoute();
const loading = ref(false);
const submitButton = ref(null);
const searchButton = ref(null);

const { t } = useI18n();

// Search state
const searchPhone = ref("");
const clientFound = ref(false);
const showAddForm = ref(false);

// Client data
const clientData = reactive({
  username: "",
  phone: "",
  address: "",
  city: "",
});

// Validation schema for search
const phoneValidation = (value) => {
  if (!value) {
    return t("phoneRequired");
  }
  return true;
};

// Validation schema for add form
const addSchema = Yup.object().shape({
  username: Yup.string().required(t("usernameRequired")),
  phone: Yup.string().required(t("phoneRequired")),
  address: Yup.string().required(t("address")),
  city: Yup.string().required(t("cityRequired")),
});

const egyptianCities = ref([
  "Cairo",
  "Alexandria",
  "Giza",
  "Shubra El-Kheima",
  "Port Said",
  "Suez",
  "Luxor",
  "Mansoura",
  "El-Mahalla El-Kubra",
  "Tanta",
  "Asyut",
  "Ismailia",
  "Faiyum",
  "Zagazig",
  "Aswan",
  "Damietta",
  "Damanhur",
  "elMinya",
  "beniSuef",
  "Qena",
]);

// Search for client
const onSearchClient = async () => {
  if (searchButton.value) {
    searchButton.value.loading = true;
    loading.value = true;
  }

  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clients?search=${searchPhone.value}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    const data = await response.json();

    if (response.ok) {
      if (data?.status && data.data.data.length) {
        // Client exists
        clientFound.value = true;
        Swal.fire({
          text: t("clientExists"),
          icon: "info",
          buttonsStyling: true,
          confirmButtonText: t("okGotIt"),
        }).then(() => {
          router.replace({ name: "apps-clients-all" });
        });
      } else {
        // Client doesn't exist, show add form
        showAddForm.value = true;
        clientData.phone = searchPhone.value; // Pre-fill phone number
      }
    } else {
      throw new Error(data?.message || t("searchFailed"));
    }
  } catch (error) {
    Swal.fire({
      text: error.message,
      icon: "error",
      buttonsStyling: true,
      confirmButtonText: t("tryAgain"),
    });
  } finally {
    if (searchButton.value) {
      searchButton.value.loading = false;
    }
    loading.value = false;
  }
};

// Add new client
const onSubmitAdd = async (values) => {
  if (submitButton.value) {
    submitButton.value.loading = true;
    loading.value = true;
  }

  try {
    const payload = {
      username: values.username,
      phone: values.phone,
      address: values.address,
      city: values.city,
    };

    const data = await offlineFetch({
      url: `${import.meta.env.VITE_APP_API_URL_NEW}/clients`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify(payload),
    });

    if (navigator.onLine) {
      router.replace({ name: "apps-clients-all" });
    }
    // const response = await fetch(
    //   `${import.meta.env.VITE_APP_API_URL_NEW}/clients`,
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
    //   Swal.fire({
    //     text: data.message || t("clientAddedSuccessfully"),
    //     icon: "success",
    //     buttonsStyling: true,
    //     confirmButtonText: t("okGotIt"),
    //   }).then(() => {
    //     router.replace({ name: "apps-clients-all" });
    //   });
    // } else {
    //   throw new Error(data?.message || t("addClientFailed"));
    // }
    loading.value = false;
  } catch (error) {
    Swal.fire({
      text: error.message,
      icon: "error",
      buttonsStyling: true,
      confirmButtonText: t("tryAgain"),
    });
  } finally {
    if (submitButton.value) {
      submitButton.value.loading = false;
    }
    loading.value = false;
  }
};
</script>
