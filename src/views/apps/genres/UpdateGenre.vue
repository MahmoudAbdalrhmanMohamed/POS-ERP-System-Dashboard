<template>
  <div>
    <el-card v-if="!loading" class="mx-auto">
      <h2 class="text-xl text-center font-bold">
        {{ $t("updateSupplier") }}
      </h2>

      <el-form
        ref="supplierForm"
        :model="formData"
        :rules="rules"
        label-position="top"
        @submit.prevent="onSubmitUpdate"
      >
        <!-- Name -->
        <el-form-item :label="$t('name')" prop="name">
          <el-input
            v-model="formData.name"
            :placeholder="$t('enterSupplierName')"
          />
        </el-form-item>

        <!-- Phone -->
        <el-form-item :label="$t('phone')" prop="contact">
          <el-input
            v-model="formData.contact"
            :placeholder="$t('enterSupplierPhone')"
          />
        </el-form-item>

        <!-- Submit Button -->
        <el-form-item class="text-center mt-8">
          <el-button
            type="primary"
            native-type="submit"
            :loading="submitting"
            class="w-full"
          >
            {{ $t("updateSupplier") }}
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <div v-else class="w-full h-screen grid place-items-center">
      <el-icon class="is-loading" size="32">
        <Loading />
      </el-icon>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { ElMessage } from "element-plus";
import * as Yup from "yup";
import { Loading } from "@element-plus/icons-vue";
import { useI18n } from "vue-i18n";
import { offlineFetch } from "@/utils/offlineFetchQueue.js";

const { t } = useI18n();
const router = useRouter();
const route = useRoute();
const supplierForm = ref(null);
const loading = ref(true);
const submitting = ref(false);

// Form data
const formData = ref({
  id: "",
  name: "",
  contact: "",
});

// Yup validation schema
const schema = Yup.object().shape({
  name: Yup.string().required(t("nameRequired")),
  contact: Yup.string()
    .required(t("phoneRequired"))
    .matches(/^[0-9]+$/, t("phoneMustBeNumbers")),
});

// Convert Yup schema to Element Plus rules
const rules = {
  name: [
    {
      required: true,
      message: t("nameRequired"),
      trigger: "blur",
    },
  ],
  contact: [
    {
      required: true,
      message: t("phoneRequired"),
      trigger: "blur",
    },
  ],
};

// Fetch supplier details on mount
onMounted(async () => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/suppliers/${route.params.updateGenre}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    const data = await response.json();

    if (response.ok && data?.data) {
      const supplier = data.data;
      formData.value = {
        id: supplier.id,
        name: supplier.name,
        contact: supplier.contact,
      };
    } else {
      throw new Error(data?.message || t("fetchFailed"));
    }
  } catch (error) {
    ElMessage.error(error.message || t("somethingWentWrong"));
  } finally {
    loading.value = false;
  }
});

// Submit update
const onSubmitUpdate = async () => {
  try {
    submitting.value = true;

    // Validate form
    await supplierForm.value.validate();

    const data = await offlineFetch({
      url: `${import.meta.env.VITE_APP_API_URL_NEW}/suppliers/${formData.value.id}`,
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify({
        name: formData.value.name,
        contact: formData.value.contact,
      }),
    });

    if (navigator.onLine) {
      router.push({ name: "apps-suppliers-all" });
    }

    // Make API request
    // const response = await fetch(
    //   `${import.meta.env.VITE_APP_API_URL_NEW}/suppliers/${formData.value.id}`,
    //   {
    //     method: "PUT",
    //     headers: {
    //       "Content-Type": "application/json",
    //       Authorization: `Bearer ${localStorage.getItem("authToken")}`,
    //     },
    //     body: JSON.stringify({
    //       name: formData.value.name,
    //       contact: formData.value.contact,
    //     }),
    //   },
    // );

    // const data = await response.json();

    // if (response.ok && data?.status) {
    //   ElMessage.success(data.message || t("supplierUpdated"));
    //   router.push({ name: "apps-suppliers-all" });
    // } else {
    //   throw new Error(data?.message || t("updateFailed"));
    // }
  } catch (error) {
    ElMessage.error(error.message || t("somethingWentWrong"));
  } finally {
    submitting.value = false;
  }
};
</script>

<style scoped>
.el-card {
  border-radius: 0.5rem;
}
</style>
