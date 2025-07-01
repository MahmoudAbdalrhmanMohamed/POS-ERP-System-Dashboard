<template>
  <div v-if="!loading">
    <el-card class="mx-auto">
      <h2 class="text-xl text-center font-bold">
        {{ isEditMode ? $t("Update Stock Entry") : $t("Add Stock Entry") }}
      </h2>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-position="top"
        @submit.prevent="onSubmit"
      >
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
              <el-input-number
                v-model="productPrice"
                :min="0"
                :precision="2"
                class="w-full"
              />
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
                {{ (row.quantity * row.price).toFixed(2) }}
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
            class="w-full md:w-auto"
          >
            {{
              isEditMode ? $t("Update Stock Entry") : $t("Submit Stock Entry")
            }}
          </el-button>
        </div>
      </el-form>
    </el-card>
  </div>

  <div v-else class="w-screen h-screen grid place-items-center">
    <span class="loader"></span>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { Close } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { offlineFetch } from "@/utils/offlineFetchQueue.js";

const { t } = useI18n();
const router = useRouter();
const route = useRoute();
const formRef = ref(null);
const loading = ref(false);
const submitting = ref(false);
const searchLoading = ref(false);
const supplierLoading = ref(false);

const selectedProduct = ref(null);
const productQuantity = ref(1);
const productPrice = ref(0);
const searchResults = ref([]);
const suppliers = ref([]);
const isEditMode = ref(false);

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

const onSubmit = async () => {
  try {
    submitting.value = true;

    // Validate form
    await formRef.value.validate();

    if (formData.value.items.length === 0) {
      ElMessage.error("Please add at least one product");
      return;
    }

    // Prepare the payload according to backend requirements
    const payload = {
      supplier_id: formData.value.supplier_id,
      reference_number: formData.value.reference_number,
      notes: formData.value.notes,
      items: formData.value.items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price,
        // Include item ID if in edit mode
        ...(isEditMode.value && item.id && { id: item.id }),
      })),
    };

    const url = isEditMode.value
      ? `${import.meta.env.VITE_APP_API_URL_NEW}/stock-entries/${route.params.id}`
      : `${import.meta.env.VITE_APP_API_URL_NEW}/stock-entries`;

    const method = isEditMode.value ? "PUT" : "POST";

    const data = await offlineFetch({
      url: url,
      method: method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify(payload),
    });

    if (navigator.onLine) {
      router.push({ name: "apps-stock-all" });
    }

    // const response = await fetch(url, {
    //   method,
    //   headers: {
    //     "Content-Type": "application/json",
    //     Authorization: `Bearer ${localStorage.getItem("authToken")}`,
    //   },
    //   body: JSON.stringify(payload),
    // });

    // const data = await response.json();

    // if (response.ok && data?.status) {
    //   ElMessage.success(
    //     isEditMode.value
    //       ? "Stock entry updated successfully!"
    //       : "Stock entry added successfully!",
    //   );
    //   router.push({ name: "apps-stock-all" });
    // } else {
    //   throw new Error(data.message || "Failed to process stock entry");
    // }
  } catch (error) {
    ElMessage.error(error.message || "Something went wrong!");
  } finally {
    submitting.value = false;
  }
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

// Load data for edit mode
const loadStockEntry = async (id) => {
  try {
    loading.value = true;
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/stock-entries/${id}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    const data = await response.json();

    if (response.ok && data?.data) {
      const stockEntry = data.data;

      formData.value = {
        supplier_id: stockEntry.supplier.id,
        reference_number: stockEntry.reference_number,
        notes: stockEntry.notes,
        items: stockEntry.items.map((item) => ({
          id: item.id, // Keep the item ID for updates
          product_id: item.product.id,
          product: item.product,
          quantity: item.quantity,
          price: parseFloat(item.price), // Ensure price is a number
        })),
      };

      // Load suppliers to show the current supplier name
      await searchSuppliers();
    } else {
      throw new Error(data?.message || "Failed to fetch stock entry");
    }
  } catch (error) {
    ElMessage.error(error.message);
    router.push({ name: "apps-stock-all" });
  } finally {
    loading.value = false;
  }
};

// Check if we're in edit mode on component mount
onMounted(() => {
  if (route.params.id) {
    isEditMode.value = true;
    loadStockEntry(route.params.id);
  } else {
    searchSuppliers();
    loading.value = false;
  }
});
</script>

<style scoped>
.el-form-item {
  margin-bottom: 22px;
}

.el-select {
  width: 100%;
}

.fv-row {
  margin-bottom: 1rem;
}
</style>
