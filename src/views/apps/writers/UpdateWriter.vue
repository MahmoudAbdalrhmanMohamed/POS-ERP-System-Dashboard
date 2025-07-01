<template>
  <div class="">
    <div v-if="!loading" class="mx-auto">
      <h2 class="text-xl text-center font-bold">{{ $t("updateProduct") }}</h2>

      <el-form
        ref="productForm"
        :model="formData"
        :rules="rules"
        label-position="top"
        @submit.prevent="onSubmitUpdate"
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
          <el-form-item prop="code" class="w-full">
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

        <!-- Submit Button -->
        <el-form-item class="text-center mt-8">
          <el-button
            type="primary"
            native-type="submit"
            :loading="submitting"
            class="w-full block"
          >
            {{ $t("updateProduct") }}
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
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { ElMessage } from "element-plus";
import * as Yup from "yup";
import { Loading } from "@element-plus/icons-vue";
import { offlineFetch } from "@/utils/offlineFetchQueue.js";

const router = useRouter();
const route = useRoute();
const productForm = ref(null);
const loading = ref(true);
const submitting = ref(false);
const categoryLoading = ref(false);
const categories = ref([]);
const searchQuery = ref("");

// Form data
const formData = ref({
  id: "",
  name: "",
  code: "",
  price: 0,
  wholesale_price: 0,
  quantity: 0,
  size: "",
  warning: 0,
  category_id: "",
  supplier_id: "",
});

// Yup validation schema
const schema = Yup.object().shape({
  name: Yup.string().required("اسم المنتج مطلوب"),
  code: Yup.string().required("كود المنتج مطلوب"),
  price: Yup.number()
    .required("السعر مطلوب")
    .min(0, "يجب أن يكون السعر أكبر من أو يساوي 0"),
  wholesale_price: Yup.number()
    .required("سعر الجملة مطلوب")
    .min(0, "يجب أن يكون سعر الجملة أكبر من أو يساوي 0"),
  quantity: Yup.number()
    .required("الكمية مطلوبة")
    .integer("يجب أن تكون الكمية رقماً صحيحاً")
    .min(0, "يجب أن تكون الكمية أكبر من أو تساوي 0"),
  size: Yup.string().required("الحجم مطلوب"),
  warning: Yup.number()
    .required("حد التنبيه مطلوب")
    .integer("يجب أن يكون حد التنبيه رقماً صحيحاً")
    .min(0, "يجب أن يكون حد التنبيه أكبر من أو يساوي 0"),
  category_id: Yup.string().required("التصنيف مطلوب"),
});

// Convert Yup schema to Element Plus rules
const rules = Object.entries(schema.fields).reduce((acc, [key, field]) => {
  const rule = {
    required: field.exclusiveTests.required,
    message: field.spec.label || field.spec.message,
    trigger: "blur",
  };

  if (field.type === "number") {
    rule.type = "number";
    if (field.spec.min !== undefined) {
      rule.min = field.spec.min;
      rule.message =
        field.spec.message || `يجب أن يكون ${key} على الأقل ${field.spec.min}`;
    }
  }

  acc[key] = [rule];
  return acc;
}, {});

// Fetch product details on mount
onMounted(async () => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/products/${route.params.updateWriter}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    const data = await response.json();

    if (response.ok && data?.data) {
      const product = data.data;
      formData.value = {
        id: product.id,
        name: product.name,
        code: product.code,
        price: product.price,
        wholesale_price: product.wholesale,
        quantity: product.quantity,
        size: product.size,
        warning: product.warning,
        category_id: product.category.id,
        supplier_id: product.supplier ? product.supplier.id : "",
      };

      // Load initial categories and select the current one
      await searchCategories(product.category.name);
      if (product.supplier) {
        await searchSuppliers(product.supplier.name);
      }
    } else {
      throw new Error(data?.message || "فشل في جلب بيانات المنتج");
    }
  } catch (error) {
    ElMessage.error(error.message || "حدث خطأ أثناء جلب بيانات المنتج");
  } finally {
    loading.value = false;
  }
});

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
      throw new Error(data?.message || "فشل في جلب التصنيفات");
    }
  } catch (error) {
    ElMessage.error(error.message || "حدث خطأ أثناء جلب التصنيفات");
  } finally {
    categoryLoading.value = false;
  }
};

// Submit update
const onSubmitUpdate = async () => {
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

    const data = await offlineFetch({
      url: `${import.meta.env.VITE_APP_API_URL_NEW}/products/${formData.value.id}`,
      method: "PUT",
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
    //   `${import.meta.env.VITE_APP_API_URL_NEW}/products/${formData.value.id}`,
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
    //   ElMessage.success(data.message || "تم تحديث المنتج بنجاح");
    //   router.push({ name: "apps-products-all" });
    // } else {
    //   throw new Error(data?.message || "فشل في تحديث المنتج");
    // }
  } catch (error) {
    ElMessage.error(error.message || "حدث خطأ أثناء تحديث المنتج");
  } finally {
    submitting.value = false;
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

// Handle quantity change to trigger validation update
const handleQuantityChange = () => {
  // Force re-validation when quantity changes
  productForm.value?.validateField(["supplier_id", "reference_number"]);
};
</script>

<style scoped>
.el-input-number {
  width: 100%;
}
</style>
