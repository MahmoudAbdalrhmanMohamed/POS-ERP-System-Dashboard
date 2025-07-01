<template>
  <div v-if="!loading" class="md:p-10">
    <VForm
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
              :label="city"
              :value="city"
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
  <el-dialog v-model="showError" width="50%"> {{ showErrorVal }}</el-dialog>
</template>

<script setup>
import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import Swal from "sweetalert2/dist/sweetalert2.js";
import { Field, Form as VForm, ErrorMessage } from "vee-validate";
import * as Yup from "yup";
import { useI18n } from "vue-i18n";
import { ElButton, ElIcon } from "element-plus";
import { Loading } from "@element-plus/icons-vue";
import { offlineFetch } from "@/utils/offlineFetchQueue.js";

const showError = ref(false);
const showErrorVal = ref();
const emit = defineEmits(["client-added", "cancel"]);

const loading = ref(false);
const submitButton = ref(null);

const { t } = useI18n();

// Client data
const clientData = reactive({
  username: "",
  phone: "",
  address: "",
  city: "",
});

const egyptianCities = ref([
  t("Cairo"),
  t("Alexandria"),
  t("Giza"),
  t("Shubra El-Kheima"),
  t("Port Said"),
  t("Suez"),
  t("Luxor"),
  t("Mansoura"),
  t("El-Mahalla El-Kubra"),
  t("Tanta"),
  t("Asyut"),
  t("Ismailia"),
  t("Faiyum"),
  t("Zagazig"),
  t("Aswan"),
  t("Damietta"),
  t("Damanhur"),
  t("El-Minya"),
  t("Beni Suef"),
  t("Qena"),
]);

// Validation schema for add form
const addSchema = Yup.object().shape({
  username: Yup.string()
    .required(t("usernameRequired"))
    .min(3, t("usernameTooShort"))
    .max(50, t("usernameTooLong")),
  phone: Yup.string()
    .required(t("phoneRequired"))
    .matches(/^[0-9]+$/, t("phoneMustBeNumbers"))
    .min(11, t("phoneTooShort"))
    .max(15, t("phoneTooLong")),
  address: Yup.string()
    .required(t("addressRequired"))
    .min(5, t("addressTooShort"))
    .max(200, t("addressTooLong")),
  city: Yup.string()
    .required(t("cityRequired"))
    .oneOf(egyptianCities.value, t("invalidCity")),
});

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

    const data = await offlineFetch({
      url: `${import.meta.env.VITE_APP_API_URL_NEW}/orders`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify(payload),
    });

    if (navigator.onLine) {
      if (!data?.status) {
        // data = await response.json();
        showError.value = true;
        showErrorVal.value = data.message;
      }

      if (data?.status) {
        showError.value = false;
        // Emit the new client data
        emit("client-added", {
          id: data.data.id,
          username: values.username,
          phone: values.phone,
          address: values.address,
          city: values.city,
        });
      }
    }
  } catch (error) {
    showError.value = true;
    showErrorVal.value = data.message;
  } finally {
    if (submitButton.value) {
      submitButton.value.loading = false;
    }
    loading.value = false;
  }
};
</script>
