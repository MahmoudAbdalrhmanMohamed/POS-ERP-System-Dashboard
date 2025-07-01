<template>
  <div v-if="!loading">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      @submit.prevent="onSubmit"
    >
      <div class="modal-body py-10">
        <!-- Supplier Information Section -->
        <div class="mb-10">
          <h3 class="text-lg font-bold mb-4">
            {{ $t("Supplier Information") }}
          </h3>
          <div class="flex justify-between gap-8 md:flex-row flex-col">
            <!-- Supplier -->
            <div class="fv-row mb-10 w-full">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t("Supplier")
              }}</label>
              <el-form-item prop="supplier_id">
                <el-select
                  v-model="formData.supplier_id"
                  filterable
                  remote
                  reserve-keyword
                  :placeholder="$t('Search suppliers')"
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

            <!-- Reference Number -->
            <div class="fv-row mb-10 w-full">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t("Reference Number")
              }}</label>
              <el-form-item prop="reference_number">
                <el-input
                  v-model="formData.reference_number"
                  type="text"
                  autocomplete="off"
                  placeholder="Reference number"
                />
              </el-form-item>
            </div>
          </div>

          <!-- Notes -->
          <div class="fv-row mb-10 w-full">
            <label class="form-label fs-6 fw-bold text-gray-900">{{
              $t("Notes (Optional)")
            }}</label>
            <el-input
              v-model="formData.notes"
              type="textarea"
              :rows="3"
              placeholder="Additional notes"
            />
          </div>
        </div>

        <!-- Product Selection Section -->
        <div class="mb-10">
          <h3 class="text-lg font-bold mb-4">{{ $t("Add Products") }}</h3>
          <div class="flex items-end gap-4 mb-4">
            <div class="flex-1">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t("Search Products")
              }}</label>
              <el-select
                v-model="selectedProduct"
                filterable
                remote
                reserve-keyword
                :placeholder="$t('Search products by name or code')"
                :remote-method="searchProducts"
                :loading="searchLoading"
                class="w-full"
              >
                <el-option
                  v-for="item in searchResults"
                  :key="item.id"
                  :label="`${item.name} (${item.code})`"
                  :value="item"
                />
              </el-select>
            </div>
            <div class="w-40">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t("Quantity")
              }}</label>
              <el-input-number
                v-model="productQuantity"
                :min="1"
                class="w-full"
              />
            </div>
            <div class="w-40">
              <label class="form-label fs-6 fw-bold text-gray-900">{{
                $t("Price")
              }}</label>
              <el-input-number v-model="productPrice" :min="0" class="w-full" />
            </div>
            <el-button
              type="primary"
              @click="addProduct"
              :disabled="!selectedProduct"
            >
              {{ $t("Add Product") }}
            </el-button>
          </div>
        </div>

        <!-- Products Table -->
        <div class="mb-10">
          <h3 class="text-lg font-bold mb-4">{{ $t("Selected Products") }}</h3>
          <el-table :data="formData.items" class="border" style="width: 100%">
            <el-table-column prop="code" :label="$t('Code')" width="120">
              <template #default="{ row }">
                {{ row.product?.code || "N/A" }}
              </template>
            </el-table-column>
            <el-table-column prop="name" :label="$t('Name')" width="180">
              <template #default="{ row }">
                {{ row.product?.name || "N/A" }}
              </template>
            </el-table-column>
            <el-table-column prop="price" width="180" :label="$t('Price')">
              <template #default="{ row }">
                <el-input-number v-model="row.price" :min="0" :precision="2" />
              </template>
            </el-table-column>
            <el-table-column width="180" :label="$t('Quantity')">
              <template #default="{ row }">
                <el-input-number v-model="row.quantity" :min="1" />
              </template>
            </el-table-column>
            <el-table-column :label="$t('Total')" width="120">
              <template #default="{ row }">
                {{ (row.quantity * row.price).toFixed(0) }}
              </template>
            </el-table-column>
            <el-table-column label="Actions" width="100">
              <template #default="{ $index }">
                <el-button
                  type="danger"
                  circle
                  @click="removeItem($index)"
                  title="Close"
                >
                  <el-icon><Close /></el-icon>
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- Submit Button -->
        <div class="flex justify-end">
          <el-button
            type="success"
            size="large"
            @click="onSubmit"
            :loading="submitting"
            :disabled="formData.items.length === 0"
          >
            {{ $t("Submit Stock Addition") }}
          </el-button>
        </div>
      </div>
    </el-form>
  </div>

  <div v-else class="w-screen h-screen grid place-items-center">
    <span class="loader"></span>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import Swal from "sweetalert2";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { Close } from "@element-plus/icons-vue";
import { offlineFetch } from "@/utils/offlineFetchQueue.js";

const { t } = useI18n();
const formRef = ref(null);
const loading = ref(false);
const submitting = ref(false);
const searchLoading = ref(false);
const supplierLoading = ref(false);
const router = useRouter();

const selectedProduct = ref(null);
const productQuantity = ref(1);
const productPrice = ref(0);
const searchResults = ref([]);
const suppliers = ref([]);

const formData = ref({
  supplier_id: null,
  reference_number: "",
  notes: "",
  items: [],
});

const rules = ref({
  supplier_id: [
    { required: true, message: "Supplier is required", trigger: "blur" },
  ],
  reference_number: [
    {
      required: true,
      message: "Reference number is required",
      trigger: "blur",
    },
  ],
});

// Search suppliers from API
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
    suppliers.value = [];
  } finally {
    supplierLoading.value = false;
  }
};

// Search products from API
const searchProducts = async (query) => {
  if (query) {
    searchLoading.value = true;
    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/products?search=${query}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );
      const data = await response.json();
      searchResults.value = data.data.data || [];
    } catch (error) {
      console.error("Error searching products:", error);
      searchResults.value = [];
    } finally {
      searchLoading.value = false;
    }
  } else {
    searchResults.value = [];
  }
};

// Add selected product to the table
const addProduct = () => {
  if (!selectedProduct.value) return;

  // Check if product already exists in the table
  const existingIndex = formData.value.items.findIndex(
    (item) => item.product_id === selectedProduct.value.id,
  );

  if (existingIndex >= 0) {
    // Update quantity if product exists
    formData.value.items[existingIndex].quantity += productQuantity.value;
    formData.value.items[existingIndex].price = productPrice.value;
  } else {
    // Add new product
    formData.value.items.push({
      product_id: selectedProduct.value.id,
      product: selectedProduct.value, // Store the full product object for display
      quantity: productQuantity.value,
      price: productPrice.value,
    });
  }

  // Reset selection
  selectedProduct.value = null;
  productQuantity.value = 1;
  productPrice.value = 0;
};

// Remove an item from the list
const removeItem = (index) => {
  formData.value.items.splice(index, 1);
};

const onSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;

    if (formData.value.items.length === 0) {
      Swal.fire({
        text: "Please add at least one product",
        icon: "error",
        confirmButtonText: "OK",
      });
      return;
    }

    submitting.value = true;

    try {
      // Prepare the payload according to backend requirements
      const payload = {
        supplier_id: formData.value.supplier_id,
        reference_number: formData.value.reference_number,
        notes: formData.value.notes,
        items: formData.value.items.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
          price: item.price,
        })),
      };

      const data = await offlineFetch({
        url: `${import.meta.env.VITE_APP_API_URL_NEW}/stock-entries`,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify(payload),
      });

      if (navigator.onLine) {
        resetForm();
        router.push({ name: "apps-stock-all" });
      }

      // const response = await fetch(
      //   `${import.meta.env.VITE_APP_API_URL_NEW}/stock-entries`,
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
      // submitting.value = false;

      // if (response.ok && data?.status) {
      //   Swal.fire({
      //     text: "Stock added successfully!",
      //     icon: "success",
      //     confirmButtonText: "OK",
      //   });
      //   resetForm();
      //   router.push({ name: "apps-stock-all" });
      // } else {
      //   throw new Error(data.message || "Failed to add stock.");
      // }
    } catch (error) {
      submitting.value = false;
      Swal.fire({
        text: error.message || "Something went wrong!",
        icon: "error",
        confirmButtonText: "Retry",
      });
    }
  });
};

const resetForm = () => {
  formRef.value?.resetFields();
  formData.value = {
    supplier_id: null,
    reference_number: "",
    notes: "",
    items: [],
  };
  selectedProduct.value = null;
  productQuantity.value = 1;
  productPrice.value = 0;
  searchResults.value = [];
  suppliers.value = [];
};

// Load suppliers on component mount
onMounted(() => {
  searchSuppliers();
});
</script>

<style scoped>
.el-select {
  width: 100%;
}

.fv-row {
  margin-bottom: 1rem;
}
</style>
