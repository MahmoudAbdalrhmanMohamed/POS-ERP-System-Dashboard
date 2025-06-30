<template>
  <div v-if="!loading">
    <div class="mb-10" v-if="!clientFound">
      <h3 class="text-lg font-bold mb-4">{{ $t("Search Client") }}</h3>
      <div class="flex items-end gap-4">
        <div class="flex-1">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("phoneOrName")
          }}</label>
          <el-select
            v-model="formData.client_id"
            filterable
            remote
            reserve-keyword
            size="large"
            :placeholder="$t('enterPhoneOrName')"
            :remote-method="remoteClientSearch"
            :loading="clientSearchLoading"
            @visible-change="
              (visible) =>
                visible &&
                clientSearchResults.length === 0 &&
                remoteClientSearch('')
            "
            @scroll-to-bottom="loadMoreClients"
          >
            <el-option
              v-for="item in clientSearchResults"
              :key="item.id"
              :label="`${item.username} - ${item.phone}`"
              :value="item.id"
            />
            <el-option v-if="clientSearchLoading && clientPage > 1" disabled>
              <span class="loader small"></span>
            </el-option>
            <el-option
              v-if="clientSearchResults.length === 0 && !clientSearchLoading"
              disabled
            >
              {{ $t("noClientsFound") }}
            </el-option>
          </el-select>
        </div>
        <el-button
          type="primary"
          @click="searchClient"
          :loading="searchingClient"
        >
          {{ $t("add") }}
        </el-button>
      </div>
    </div>

    <div v-else>
      <div class="mb-10">
        <h3 class="text-lg font-bold mb-4">
          {{ $t("Customer Information") }}
        </h3>
      </div>
      <el-select
        v-model="formData.client_id"
        filterable
        remote
        reserve-keyword
        size="large"
        :placeholder="$t('enterPhoneOrName')"
        :remote-method="remoteClientSearch"
        :loading="clientSearchLoading"
        @visible-change="
          (visible) =>
            visible &&
            clientSearchResults.length === 0 &&
            remoteClientSearch('')
        "
        @scroll-to-bottom="loadMoreClients"
      >
        <el-option
          v-for="item in clientSearchResults"
          :key="item.id"
          :label="`${item.username} - ${item.phone}`"
          :value="item.id"
        />
        <el-option v-if="clientSearchLoading && clientPage > 1" disabled>
          <span class="loader small"></span>
        </el-option>
        <el-option
          v-if="clientSearchResults.length === 0 && !clientSearchLoading"
          disabled
        >
          {{ $t("noClientsFound") }}
        </el-option>
      </el-select>
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        @submit.prevent="onSubmit"
      >
        <div class="modal-body py-10">
          <!-- Product Selection Section -->
          <div class="mb-10">
            <h3 class="text-lg font-bold mb-4">{{ $t("Add Products") }}</h3>
            <div class="flex items-end gap-4 mb-4">
              <div class="flex-1">
                <label class="form-label fs-6 fw-bold text-gray-900">{{
                  $t("searchProducts")
                }}</label>
                <el-select
                  v-model="selectedProduct"
                  filterable
                  remote
                  reserve-keyword
                  :placeholder="$t('searchProductsByNameOrCode')"
                  :remote-method="searchItems"
                  :loading="searchLoading"
                  class="w-full"
                  @change="handleProductSelect"
                  @popup-scroll="fetchMore"
                >
                  <el-option
                    v-for="item in searchResults"
                    :key="item.id"
                    :label="`${item.name} (${item.code}) - ${item.price} EGP`"
                    :value="item.id"
                    :item="item"
                  />
                  <el-option v-if="searchLoading" disabled :value="undefined">
                    <span class="loader small"></span>
                  </el-option>
                  <el-option
                    v-if="searchResults.length === 0 && !searchLoading"
                    disabled
                    :value="undefined"
                  >
                    {{ $t("noProductsFound") }}
                  </el-option>
                </el-select>
              </div>
              <div class="w-32">
                <label class="form-label fs-6 fw-bold text-gray-900">{{
                  $t("Quantity")
                }}</label>
                <el-input-number
                  v-model="productQuantity"
                  :min="1"
                  class="w-full"
                />
              </div>
              <el-button
                type="primary"
                @click="addProduct"
                :disabled="!selectedProduct"
              >
                {{ $t("addProduct") }}
              </el-button>
            </div>
          </div>

          <!-- Products Table -->
          <div class="mb-10">
            <h3 class="text-lg font-bold mb-4">
              {{ $t("Selected Products") }}
            </h3>
            <el-table
              :data="formData.products"
              class="border"
              style="width: 100%"
            >
              <el-table-column prop="code" :label="$t('Code')" />
              <el-table-column prop="name" width="180" :label="$t('Name')" />
              <el-table-column prop="size" :label="$t('Size')" />
              <el-table-column
                prop="price"
                width="180"
                :label="$t('Price (EGP)')"
              >
                <template #default="{ row }">
                  <el-input-number v-model="row.price" />
                </template>
              </el-table-column>
              <el-table-column width="180" :label="$t('Quantity')">
                <template #default="{ row }">
                  <el-input-number
                    v-model="row.quantity"
                    :min="1"
                    @change="calculateTotal(row)"
                  />
                </template>
              </el-table-column>
              <el-table-column :label="$t('Total (EGP)')">
                <template #default="{ row }">
                  {{ (row.quantity * row.price).toFixed(0) }}
                </template>
              </el-table-column>
              <el-table-column :label="$t('Note')" width="200">
                <template #default="{ row }">
                  <el-input
                    v-model="row.note"
                    :placeholder="$t('Optional note')"
                  />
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
          <div class="fv-row w-full text-right">
            <h3 class="text-lg font-bold">
              {{ $t("Sub Total:") }} {{ calculateSubTotal() }}
              {{ $t("EGP") }}
            </h3>
          </div>
          <!-- Order Summary -->
          <div class="mb-10">
            <h3 class="text-lg font-bold mb-4">{{ $t("Order Summary") }}</h3>
            <div class="flex justify-between gap-8 md:flex-row flex-col">
              <div class="fv-row mb-10 w-full">
                <label class="form-label fs-6 fw-bold text-gray-900">{{
                  $t("Discount (EGP)")
                }}</label>
                <el-input-number
                  v-model="formData.discount"
                  :min="0"
                  class="w-full"
                />
              </div>
              <div class="fv-row mb-10 w-full">
                <label class="form-label fs-6 fw-bold text-gray-900">{{
                  $t("Delivery Fee (EGP)")
                }}</label>
                <el-input-number
                  v-model="formData.delivery"
                  :min="0"
                  class="w-full"
                />
              </div>
            </div>
            <div class="flex gap-4 items-center justify-end">
              <div class="fv-row w-fit text-right">
                <h3 class="text-lg w-fit font-bold">
                  {{ $t("Grand Total:") }} {{ calculateGrandTotal() }}
                  {{ $t("EGP") }}
                </h3>
              </div>
            </div>
          </div>

          <!-- Submit Button -->
          <div class="flex justify-end">
            <el-button
              type="success"
              size="large"
              @click="onSubmit"
              :loading="submitting"
              :disabled="formData.products.length === 0"
            >
              {{ $t("Submit Order") }}
            </el-button>
          </div>
        </div>
      </el-form>
    </div>
    <el-dialog
      v-model="showAddClientDialog"
      :title="$t('Add New Client')"
      width="50%"
    >
      <add-client
        :phone="clientSearchPhone"
        @client-added="handleClientAdded"
        @cancel="showAddClientDialog = false"
      />
    </el-dialog>
  </div>

  <div v-else class="w-screen h-screen grid place-items-center">
    <span class="loader"></span>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import Swal from "sweetalert2";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { Close } from "@element-plus/icons-vue";
import addClient from "./addClient.vue";
import { offlineFetch } from "@/utils/offlineFetchQueue.js";

const { t } = useI18n();
const formRef = ref(null);
const loading = ref(false);
const submitting = ref(false);
const searchLoading = ref(false);
const searchingClient = ref(false);
const router = useRouter();

const selectedProduct = ref(null);
const productQuantity = ref(1);
const searchResults = ref([]);

const productPage = ref(1);
const productTotalPages = ref(1);
const productSearchQuery = ref("");

// Egyptian cities list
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
  t("elMinya"),
  t("beniSuef"),
  t("Qena"),
]);

const formData = ref({
  client_name: "",
  client_phone: "",
  client_address: "",
  client_city: "",
  discount: null,
  delivery: null,
  products: [],
});

const rules = ref({
  client_name: [
    { required: true, message: "Name is required", trigger: "blur" },
  ],
  client_phone: [
    { required: true, message: "Phone is required", trigger: "blur" },
  ],
  client_address: [
    { required: true, message: "Address is required", trigger: "blur" },
  ],
  client_city: [
    { required: true, message: "City is required", trigger: "blur" },
  ],
});

// Search items from API
const searchItems = async (query, reset = true) => {
  if (reset) {
    searchLoading.value = true;
    productPage.value = 1;
    productSearchQuery.value = query;
  }

  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/products?search=${productSearchQuery.value}&page=${productPage.value}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();

    if (reset) {
      searchResults.value = data.data.data || [];
    } else {
      searchResults.value = [...searchResults.value, ...(data.data.data || [])];
    }

    productTotalPages.value = data.data.meta?.total_pages || 1;
  } catch (error) {
    console.error("Error searching items:", error);
    if (reset) {
      searchResults.value = [];
    }
  } finally {
    searchLoading.value = false;
  }
};

const fetchMore = async () => {
  if (productPage.value >= productTotalPages.value) return;

  productPage.value += 1;
  await searchItems(productSearchQuery.value, false);
};

// Remove an item from the list
const removeItem = (index) => {
  formData.value.products.splice(index, 1);
};

// Calculate total for a single item
const calculateTotal = (item) => {
  return (item.quantity * item.price).toFixed(2);
};

// Calculate grand total for all items
const calculateGrandTotal = () => {
  const itemsTotal = formData.value.products.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0,
  );
  const total = itemsTotal - formData.value.discount + formData.value.delivery;
  formData.value.total = total; // Update the total in form data
  return total.toFixed(0);
};
const calculateSubTotal = () => {
  const itemsTotal = formData.value.products.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0,
  );
  const total = itemsTotal;
  return total.toFixed(0);
};

// Modify onSubmit to handle both cases
const onSubmit = () => {
  formRef.value?.validate(async (valid) => {
    if (!valid && !clientFound.value) return;

    if (formData.value.products.length === 0) {
      Swal.fire({
        text: "Please add at least one product",
        icon: "error",
        confirmButtonText: "OK",
      });
      return;
    }

    submitting.value = true;

    try {
      calculateGrandTotal();

      // Prepare payload based on whether client exists or is new
      const payload = {
        client_id: clientFound.value ? formData.value.client_id : null,
        discount: formData.value.discount,
        total: formData.value.total,
        delivery: formData.value.delivery,
        products: formData.value.products.map((product) => ({
          id: product.id,
          quantity: product.quantity,
          price: product.price,
          note: product.note || "",
        })),
      };

      // const response = await fetch(
      //   `${import.meta.env.VITE_APP_API_URL_NEW}/orders`,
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

      // const data = await response.json();
      submitting.value = false;

      if (data?.status) {
        Swal.fire({
          text: "Order created successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        resetForm();
        router.push(`/apps/items/one/print/${data.data.id}`);
      } else {
        Swal.fire({
          text: "Order created successfully! on Offline",
          icon: "success",
          confirmButtonText: "OK",
        });
        resetForm();
        router.push(`/apps/items/one/print/${data.data.id}`);
      }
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

// Update resetForm to reset client search as well
const resetForm = () => {
  formRef.value?.resetFields();
  formDataV2.value = {
    client_id: null,
    client_name: "",
    client_phone: "",
    client_address: "",
    client_city: "",
    discount: 0,
    delivery: 0,
    products: [],
  };
  clientSearchPhone.value = "";
  clientFound.value = false;
  clientInfo.value = null;
  selectedProduct.value = null;
  productQuantity.value = 1;
  searchResults.value = [];
};

// Client search and info
const clientSearchPhone = ref("");
const clientFound = ref(false);
const clientInfo = ref(null);
const showAddClientDialog = ref(false);

const searchClient = async () => {
  if (!formData.value.client_id) {
    showAddClientDialog.value = true;
    return;
  }

  // If we have a selected client (from the dropdown), set clientFound to true
  clientFound.value = true;
  clientInfo.value = formData.value.client_id;
};

// Handle when a new client is added
const handleClientAdded = (newClient) => {
  clientFound.value = true;
  clientInfo.value = newClient;
  formData.value.client_id = newClient.id; // Set client ID for order
  showAddClientDialog.value = false;
  clientSearchResults.value = [newClient];
};

// Update formData structure to include client_id
const formDataV2 = ref({
  client_id: null, // Will be set when client is found or created
  client_name: "",
  client_phone: "",
  client_address: "",
  client_city: "",
  discount: 0,
  delivery: 0,
  products: [],
});

const clientSearchQuery = ref("");
const clientSearchLoading = ref(false);
const clientPage = ref(1);
const clientTotalPages = ref(1);
const clientSearchResults = ref([]);

const remoteClientSearch = async (query) => {
  clientSearchQuery.value = query;
  clientPage.value = 1; // Reset to first page on new search
  clientSearchLoading.value = true;

  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clients?search=${query}&page=${clientPage.value}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    const data = await response.json();

    if (response.ok && data?.status) {
      clientSearchResults.value = data.data.data || [];
      clientTotalPages.value = data.data.meta.total_pages;
    } else {
      clientSearchResults.value = [];
      throw new Error(data.message || "Failed to search clients");
    }
  } catch (error) {
    console.error("Client search error:", error);
    clientSearchResults.value = [];
  } finally {
    clientSearchLoading.value = false;
  }
};

const loadMoreClients = async () => {
  if (clientPage.value >= clientTotalPages.value) return;

  clientPage.value += 1;
  clientSearchLoading.value = true;

  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/clients?search=${clientSearchQuery.value}&page=${clientPage.value}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    const data = await response.json();

    if (response.ok && data?.status) {
      clientSearchResults.value = [
        ...clientSearchResults.value,
        ...(data.data.data || []),
      ];
    }
  } catch (error) {
    console.error("Load more clients error:", error);
  } finally {
    clientSearchLoading.value = false;
  }
};

const handleProductSelect = (productId) => {
  if (!productId) return;

  // Find the selected product from search results
  const product = searchResults.value.find((item) => item.id === productId);
  if (product) {
    selectedProduct.value = product;
  }
};

// Add selected product to the table
const addProduct = () => {
  if (!selectedProduct.value) return;

  // Create a new product object to avoid reference issues
  const productToAdd = {
    ...selectedProduct.value,
    quantity: productQuantity.value,
    note: "",
    price: selectedProduct.value.price, // Ensure price is set
  };

  formData.value.products.push(productToAdd);

  // Reset selection
  selectedProduct.value = null;
  productQuantity.value = 1;
  searchResults.value = []; // Clear search results
};
</script>

<style scoped>
.el-select {
  width: 100%;
}

.fv-row {
  margin-bottom: 1rem;
}
</style>
