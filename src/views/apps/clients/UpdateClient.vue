<template>
  <div v-if="!loading">
    <!-- Form -->
    <VForm
      class="form w-full"
      id="kt_update_client_form"
      @submit="onSubmitUpdate"
      :validation-schema="updateSchema"
    >
      <!-- Heading -->
      <div class="text-center mb-10">
        <h1 class="text-gray-900 mb-3 text-xl md:text-3xl">
          {{ $t("updateClient") }}
        </h1>
      </div>

      <!-- Client Information -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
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

        <!-- Phone -->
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
            $t("noOfOrders")
          }}</label>
          <Field
            name="noOfOrders"
            v-model="clientData.noOfOrders"
            class="form-control form-control-lg form-control-solid"
            type="number"
            min="0"
          />
          <div class="fv-plugins-message-container">
            <div class="fv-help-block">
              <ErrorMessage name="noOfOrders" />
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
      <div class="fv-row mb-10 mt-4">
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

      <!-- Submit Button -->
      <div class="text-center">
        <el-button
          type="primary"
          native-type="submit"
          ref="submitButton"
          id="kt_update_client_submit"
          class="w-100 mb-5"
          size="large"
        >
          <span class="indicator-label">{{ $t("updateClient") }}</span>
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

const router = useRouter();
const route = useRoute();
const loading = ref(true);
const submitButton = ref(null);

const { t } = useI18n();

// Client data
const clientData = reactive({
  username: "",
  phone: "",
  noOfOrders: 0,
  city: "",
  address: "",
});

// Validation schema
const updateSchema = Yup.object().shape({
  username: Yup.string().required(t("usernameRequired")),
  phone: Yup.string()
    .required(t("phoneRequired"))
    .matches(/^[0-9]+$/, t("phoneMustBeNumbers")),
  noOfOrders: Yup.number()
    .required(t("noOfOrdersRequired"))
    .min(0, t("noOfOrdersMustBePositive")),
  city: Yup.string().required(t("cityRequired")),
  address: Yup.string().required(t("address")),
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

// Fetch client details on mount
onMounted(async () => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clients/${route.params.updateClient}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    const data = await response.json();

    if (response.ok && data?.data) {
      const client = data.data;

      clientData.username = client.username || "";
      clientData.phone = client.phone || "";
      clientData.noOfOrders = client.noOfOrders || 0;
      clientData.city = client.city || "";
      clientData.address = client.address || "";

      loading.value = false;
    } else {
      throw new Error(data?.message || t("fetchFailed"));
    }
  } catch (error) {
    Swal.fire({
      text: error.message,
      icon: "error",
      buttonsStyling: false,
      confirmButtonText: t("tryAgain"),
    });
    loading.value = false;
  }
});

// Submit function
const onSubmitUpdate = async (values) => {
  if (submitButton.value) {
    submitButton.value.loading = true;
    loading.value = true;
  }

  try {
    const payload = {
      username: values.username,
      phone: values.phone,
      noOfOrders: values.noOfOrders,
      city: values.city,
      address: values.address,
    };

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clients/${route.params.updateClient}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify(payload),
      },
    );

    const data = await response.json();

    if (response.ok && data?.status) {
      Swal.fire({
        text: data.message || t("clientUpdated"),
        icon: "success",
        buttonsStyling: true,
        confirmButtonText: t("okGotIt"),
      }).then(() => {
        router.replace({ name: "apps-clients-all" });
      });
    } else {
      throw new Error(data?.message || t("updateFailed"));
    }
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
  }
};
// test
</script>
