<template>
  <el-dialog v-model="visible" :title="$t('searchClient')" width="600px">
    <div v-if="!loading">
      <!-- Search Form -->
      <VForm class="form w-full" @submit="onSearchClient">
        <div class="fv-row mb-5">
          <label class="form-label">{{ $t("phoneNumber") }}</label>
          <Field
            name="searchPhone"
            v-model="searchPhone"
            class="form-control form-control-lg form-control-solid"
            type="tel"
            autocomplete="off"
            :rules="phoneValidation"
          />
          <ErrorMessage name="searchPhone" class="text-red-500 text-sm" />
        </div>
        <div class="text-center">
          <el-button type="primary" native-type="submit" size="large">
            {{ $t("search") }}
          </el-button>
        </div>
      </VForm>

      <!-- Client Result List -->
      <div v-if="clientResults.length" class="mt-6 space-y-4">
        <div
          v-for="client in clientResults"
          :key="client.id"
          class="p-4 border rounded-md flex justify-between items-center"
        >
          <div>
            <p class="font-bold text-gray-800">{{ client.username }}</p>
            <p class="text-gray-500 text-sm">{{ client.phone }}</p>
          </div>
          <el-button
            type="success"
            size="small"
            @click="allowCredit(client.id)"
          >
            {{ $t("allowCredit") }}
          </el-button>
        </div>
      </div>
    </div>

    <!-- Loading Spinner -->
    <div v-else class="w-full h-40 grid place-items-center">
      <el-icon class="is-loading" style="font-size: 40px">
        <Loading />
      </el-icon>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import { Field, Form as VForm, ErrorMessage } from "vee-validate";
import { ElButton, ElIcon, ElDialog } from "element-plus";
import { Loading } from "@element-plus/icons-vue";
import { useI18n } from "vue-i18n";
import Swal from "sweetalert2";
import { offlineFetch } from "@/utils/offlineFetchQueue.js";

const emit = defineEmits(["new"]);
const { t } = useI18n();
const visible = ref(false);
const loading = ref(false);
const searchPhone = ref("");
const clientResults = ref([]);

const phoneValidation = (value) => {
  if (!value) return t("phoneRequired");
  if (!/^[0-9]+$/.test(value)) return t("phoneMustBeNumbers");
  return true;
};

const onSearchClient = async () => {
  loading.value = true;
  clientResults.value = [];

  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clients?search=${searchPhone.value}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();

    if (response.ok && data?.status && data.data?.data?.length) {
      clientResults.value = data.data.data;
    } else {
      Swal.fire({
        icon: "info",
        text: t("noClientFound"),
        confirmButtonText: t("okGotIt"),
      });
    }
  } catch (error) {
    Swal.fire({
      icon: "error",
      text: error.message || t("searchFailed"),
      confirmButtonText: t("tryAgain"),
    });
  } finally {
    loading.value = false;
  }
};

const allowCredit = async (id) => {
  loading.value = true;

  try {
    const data = await offlineFetch({
      url: `${import.meta.env.VITE_APP_API_URL_NEW}/clients/${id}/allow-credit`,
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
    });

    // old

    //   const response = await fetch(
    //     `${import.meta.env.VITE_APP_API_URL_NEW}/clients/${id}/allow-credit`,
    //     {
    //       method: "PATCH",
    //       headers: {
    //         Authorization: `Bearer ${localStorage.getItem("authToken")}`,
    //       },
    //     },
    //   );

    //   if (!response.ok) {
    //     const errorData = await response.json();
    //     throw new Error(errorData.message);
    //   }

    //   Swal.fire({
    //     icon: "success",
    //     text: t("clientAllowed"),
    //     confirmButtonText: t("okGotIt"),
    //   });

    emit("new");

    visible.value = false; // Close modal
  } catch (error) {
    Swal.fire({
      icon: "error",
      text: error.message || t("operationFailed"),
      confirmButtonText: t("tryAgain"),
    });
  } finally {
    loading.value = false;
  }
};
</script>
