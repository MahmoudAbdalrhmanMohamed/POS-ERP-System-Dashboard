<template>
  <div class="">
    <div v-if="!loading" class="w-full mx-auto">
      <h2 class="text-xl text-center font-bold">{{ $t("addNewProduct") }}</h2>

      <el-form
        ref="productForm"
        :model="formData"
        :rules="rules"
        label-position="top"
        @submit.prevent="onSubmit"
      >
        <!-- Name -->
        <el-form-item prop="name">
          <label>{{ $t("productName") }}</label>
          <el-input
            v-model="formData.name"
            :placeholder="$t('enterProductName')"
          />
        </el-form-item>

        <div class="flex gap-4 md:flex-row flex-col">
          <!-- Code -->
          <el-form-item class="w-full" prop="code">
            <label>{{ $t("productCode") }}</label>
            <el-input
              v-model="formData.code"
              :placeholder="$t('enterProductCode')"
            />
          </el-form-item>

          <!-- Price -->
          <el-form-item class="w-full" prop="price">
            <label>{{ $t("price") }}</label>
            <el-input-number
              v-model="formData.price"
              :min="0"
              :step="1"
              controls-position="right"
              class="w-full"
            />
          </el-form-item>
        </div>
        <div class="flex gap-4 md:flex-row flex-col">
          <!-- Wholesale Price -->
          <el-form-item class="w-full" prop="wholesale_price">
            <label>{{ $t("wholesalePrice") }}</label>
            <el-input-number
              v-model="formData.wholesale_price"
              :min="0"
              :step="1"
              controls-position="right"
              class="w-full"
            />
          </el-form-item>

          <!-- Quantity -->
          <el-form-item class="w-full" prop="quantity">
            <label>{{ $t("availableQuantity") }}</label>
            <el-input-number
              v-model="formData.quantity"
              :min="0"
              controls-position="right"
              class="w-full"
              @change="handleQuantityChange"
            />
          </el-form-item>
        </div>

        <div class="flex gap-4 md:flex-row flex-col">
          <!-- Size -->
          <el-form-item class="w-full" prop="size">
            <label>{{ $t("size") }}</label>
            <el-input
              v-model="formData.size"
              :placeholder="$t('enterProductSize')"
            />
          </el-form-item>

          <!-- Warning Quantity -->
          <el-form-item class="w-full" prop="warning">
            <label>{{ $t("alertThreshold") }}</label>
            <el-input-number
              v-model="formData.warning"
              :min="0"
              controls-position="right"
              class="w-full"
            />
            <span class="text-xs text-gray-500">{{
              $t("alertThresholdDescription")
            }}</span>
          </el-form-item>
        </div>

        <div class="flex gap-4 md:flex-row flex-col">
          <!-- Category Search -->
          <el-form-item class="w-full" prop="category_id">
            <label>{{ $t("category") }}</label>
            <el-select
              v-model="formData.category_id"
              filterable
              remote
              reserve-keyword
              :placeholder="$t('searchCategory')"
              :remote-method="searchCategories"
              :loading="categoryLoading"
              class="w-full"
            >
              <el-option
                v-for="category in categories"
                :key="category.id"
                :label="category.name"
                :value="category.id"
              />
            </el-select>
          </el-form-item>

          <!-- Supplier Section (conditionally required) -->
          <div class="fv-row mt-1 w-full">
            <label class="form-label fs-6 fw-bold text-gray-900">
              {{ $t("supplier") }}
            </label>
            <el-form-item prop="supplier_id">
              <el-select
                v-model="formData.supplier_id"
                filterable
                remote
                reserve-keyword
                :placeholder="$t('searchSupplier')"
                :remote-method="searchSuppliers"
                :loading="supplierLoading"
                class="w-full"
              >
                <el-option
                  v-for="supplier in suppliers"
                  :key="supplier.id"
                  :label="supplier.name"
                  :value="supplier.id"
                />
              </el-select>
            </el-form-item>
          </div>
        </div>
        <div class="fv-row w-full">
          <label class="form-label fs-6 fw-bold text-gray-900">
            {{ $t("referenceNumber") }}
          </label>
          <el-form-item prop="reference_number">
            <el-input
              v-model="formData.reference_number"
              type="text"
              autocomplete="off"
              :placeholder="$t('enterReferenceNumber')"
            />
          </el-form-item>
        </div>

        <!-- Submit Button -->
        <el-form-item class="text-center mt-8">
          <el-button
            type="primary"
            native-type="submit"
            :loading="submitting"
            class="w-full block"
          >
            {{ $t("addProduct") }}
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <div v-else class="w-full h-screen grid place-items-center">
      <el-icon class="is-loading" size="32">
        <Loading />
      </el-icon>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import * as Yup from "yup";
import { Loading } from "@element-plus/icons-vue";
import { useI18n } from "vue-i18n";
import { offlineFetch } from "@/utils/offlineFetchQueue.js";

const { t } = useI18n();
const router = useRouter();
const productForm = ref(null);
const loading = ref(false);
const submitting = ref(false);
const categoryLoading = ref(false);
const categories = ref([]);
const searchQuery = ref("");

// Form data
const formData = ref({
  name: "",
  code: "",
  price: 0,
  wholesale_price: 0,
  quantity: 0,
  size: "",
  warning: 0,
  category_id: "",
  supplier_id: null,
  reference_number: "",
});

// Dynamic validation based on quantity
const supplierRequired = computed(() => formData.value.quantity > 1);

// Yup validation schema
const schema = Yup.object().shape({
  name: Yup.string().required(t("validation.productNameRequired")),
  code: Yup.string().required(t("validation.productCodeRequired")),
  price: Yup.number()
    .required(t("validation.priceRequired"))
    .min(0, t("validation.priceMin")),
  wholesale_price: Yup.number()
    .required(t("validation.wholesalePriceRequired"))
    .min(0, t("validation.wholesalePriceMin")),
  quantity: Yup.number()
    .required(t("validation.quantityRequired"))
    .integer(t("validation.quantityInteger"))
    .min(0, t("validation.quantityMin")),
  size: Yup.string().required(t("validation.sizeRequired")),
  warning: Yup.number()
    .required(t("validation.warningRequired"))
    .integer(t("validation.warningInteger"))
    .min(0, t("validation.warningMin")),
  category_id: Yup.string().required(t("validation.categoryRequired")),
  supplier_id: Yup.mixed().when("quantity", {
    is: (quantity) => quantity > 1,
    then: Yup.string().required(t("validation.supplierRequired")),
    otherwise: Yup.mixed().notRequired(),
  }),
  reference_number: Yup.mixed().when("quantity", {
    is: (quantity) => quantity > 1,
    then: Yup.string().required(t("validation.referenceNumberRequired")),
    otherwise: Yup.mixed().notRequired(),
  }),
});

// Convert Yup schema to Element Plus rules
const rules = computed(() => {
  const baseRules = {
    name: [
      {
        required: true,
        message: t("validation.productNameRequired"),
        trigger: "blur",
      },
    ],
    code: [
      {
        required: true,
        message: t("validation.productCodeRequired"),
        trigger: "blur",
      },
    ],
    price: [
      {
        required: true,
        message: t("validation.priceRequired"),
        trigger: "blur",
      },
      {
        type: "number",
        min: 0,
        message: t("validation.priceMin"),
        trigger: "blur",
      },
    ],
    wholesale_price: [
      {
        required: true,
        message: t("validation.wholesalePriceRequired"),
        trigger: "blur",
      },
      {
        type: "number",
        min: 0,
        message: t("validation.wholesalePriceMin"),
        trigger: "blur",
      },
    ],
    quantity: [
      {
        required: true,
        message: t("validation.quantityRequired"),
        trigger: "blur",
      },
      {
        type: "number",
        integer: true,
        message: t("validation.quantityInteger"),
        trigger: "blur",
      },
      {
        type: "number",
        min: 0,
        message: t("validation.quantityMin"),
        trigger: "blur",
      },
    ],
    size: [
      {
        required: true,
        message: t("validation.sizeRequired"),
        trigger: "blur",
      },
    ],
    warning: [
      {
        required: true,
        message: t("validation.warningRequired"),
        trigger: "blur",
      },
      {
        type: "number",
        integer: true,
        message: t("validation.warningInteger"),
        trigger: "blur",
      },
      {
        type: "number",
        min: 0,
        message: t("validation.warningMin"),
        trigger: "blur",
      },
    ],
    category_id: [
      {
        required: true,
        message: t("validation.categoryRequired"),
        trigger: "change",
      },
    ],
  };

  // Add conditional validation for supplier fields
  if (supplierRequired.value) {
    baseRules.supplier_id = [
      {
        required: true,
        message: t("validation.supplierRequired"),
        trigger: "change",
      },
    ];
    baseRules.reference_number = [
      {
        required: true,
        message: t("validation.referenceNumberRequired"),
        trigger: "blur",
      },
    ];
  }

  return baseRules;
});

// Handle quantity change to trigger validation update
const handleQuantityChange = () => {
  // Force re-validation when quantity changes
  productForm.value?.validateField(["supplier_id", "reference_number"]);
};

// Search categories from API
const searchCategories = async (query) => {
  try {
    categoryLoading.value = true;
    searchQuery.value = query;

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/categories?search=${searchQuery.value}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    const data = await response.json();
    if (response.ok && data?.status) {
      categories.value = data.data.data;
    } else {
      throw new Error(data?.message || t("errors.fetchCategoriesFailed"));
    }
  } catch (error) {
    ElMessage.error(error.message || t("errors.genericError"));
  } finally {
    categoryLoading.value = false;
  }
};

// Search suppliers from API
const suppliers = ref([]);
const supplierLoading = ref(false);
const searchSuppliers = async (query) => {
  supplierLoading.value = true;
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/suppliers?search=${query || ""}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();
    suppliers.value = data.data.data || [];
  } catch (error) {
    console.error("Error searching suppliers:", error);
    ElMessage.error(t("errors.fetchSuppliersFailed"));
    suppliers.value = [];
  } finally {
    supplierLoading.value = false;
  }
};

// Submit form
const onSubmit = async () => {
  try {
    submitting.value = true;

    // Validate form
    await productForm.value.validate();

    // Prepare payload
    const payload = {
      name: formData.value.name,
      code: formData.value.code,
      price: formData.value.price,
      wholesale: formData.value.wholesale_price,
      quantity: formData.value.quantity,
      size: formData.value.size,
      warning: formData.value.warning,
      category_id: formData.value.category_id,
    };
    if (formData.value.quantity > 0) {
      payload.supplier_id = formData.value.supplier_id;
      payload.reference_number = formData.value.reference_number;
    }

    const data = await offlineFetch({
      url: `${import.meta.env.VITE_APP_API_URL_NEW}/products`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify(payload),
    });

    if (navigator.onLine) {
      router.push({ name: "apps-products-all" });
    }

    // Make API request
    // const response = await fetch(
    //   `${import.meta.env.VITE_APP_API_URL_NEW}/products`,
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
    //   ElMessage.success(data.message || t("success.productAdded"));
    //   router.push({ name: "apps-products-all" });
    // } else {
    //   throw new Error(data?.message || t("errors.addProductFailed"));
    // }
  } catch (error) {
    ElMessage.error(error.message || t("errors.genericError"));
  } finally {
    submitting.value = false;
  }
};

// Load initial data
onMounted(() => {
  searchCategories("");
  searchSuppliers("");
});
</script>

<style scoped>
.el-input-number {
  width: 100%;
}
</style>
