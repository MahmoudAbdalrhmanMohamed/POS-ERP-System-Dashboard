<template>
  <!--begin::Container-->
  <div class="container">
    <!--begin::Card-->
    <div class="card">
      <!--begin::Card header-->
      <div class="card-header border-0 pt-6">
        <!--begin::Card title-->
        <div class="card-title">
          <h2 class="fw-bold">{{ $t("orderDetails") }}</h2>
        </div>
        <!--end::Card title-->
      </div>
      <!--end::Card header-->

      <!--begin::Card body-->
      <div class="card-body pt-0">
        <div v-if="loading" class="d-flex justify-content-center py-20">
          <span class="spinner-border text-primary"></span>
        </div>

        <div v-if="order" class="row g-10">
          <!--begin::Col-->
          <div class="col-md-8">
            <!--begin::Order info-->
            <div class="card mb-5 mb-xl-8">
              <!--begin::Header-->
              <div class="card-header border-0 pt-5">
                <h3 class="card-title align-items-start flex-column">
                  <span class="card-label fw-bold fs-3 mb-1">{{
                    $t("orderInfo")
                  }}</span>
                </h3>
              </div>
              <!--end::Header-->

              <!--begin::Body-->
              <div class="card-body py-3">
                <div class="table-responsive">
                  <table
                    class="table table-row-bordered table-row-dashed gy-4 align-middle fw-semibold"
                  >
                    <tbody>
                      <tr>
                        <td class="">{{ $t("orderID") }}</td>
                        <td class="text-gray-500">{{ order.id }}</td>
                      </tr>
                      <tr>
                        <td class="">{{ $t("orderCode") }}</td>
                        <td class="text-gray-500">{{ order.code }}</td>
                      </tr>
                      <tr>
                        <td class="">{{ $t("date") }}</td>
                        <td class="text-gray-500">
                          {{ formatDate(order.date) }}
                        </td>
                      </tr>
                      <tr>
                        <td class="">{{ $t("subtotal") }}</td>
                        <td class="text-gray-500">
                          {{ formatCurrency(order.subtotal) }}
                        </td>
                      </tr>
                      <tr>
                        <td class="">{{ $t("discount") }}</td>
                        <td class="text-gray-500">
                          {{ formatCurrency(order.discount) }}
                        </td>
                      </tr>
                      <tr>
                        <td class="">{{ $t("total") }}</td>
                        <td class="text-gray-500 text-success fw-bold">
                          {{
                            formatCurrency(
                              order.total - order.discount + order.delivery,
                            )
                          }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <!--end::Body-->
            </div>
            <!--end::Order info-->

            <!--begin::Products-->
            <div class="card mb-5 mb-xl-8">
              <!--begin::Header-->
              <div class="card-header border-0 pt-5">
                <h3 class="card-title align-items-start flex-column">
                  <span class="card-label fw-bold fs-3 mb-1">{{
                    $t("products")
                  }}</span>
                  <span class="mt-1 fw-semibold fs-7"
                    >{{ order.products.length }} {{ $t("items") }}</span
                  >
                </h3>
              </div>
              <!--end::Header-->

              <!--begin::Body-->
              <div class="card-body py-3">
                <div class="table-responsive">
                  <table class="table table-row-dashed align-middle gs-0 gy-4">
                    <thead>
                      <tr class="fw-bold bg-light">
                        <th class="ps-4">{{ $t("product") }}</th>

                        <th>{{ $t("quantity") }}</th>
                        <th>{{ $t("price") }}</th>
                        <th>{{ $t("total") }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="product in order.products" :key="product.id">
                        <td>
                          <div class="d-flex align-items-center">
                            <div class="symbol symbol-50px me-5">
                              <span class="symbol-label bg-light-primary">
                                <span class="fs-2 text-primary">{{
                                  product.code
                                }}</span>
                              </span>
                            </div>
                            <div
                              class="d-flex justify-content-start flex-column"
                            >
                              <span class="text-gray-500 fw-bold">{{
                                product.name
                              }}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span class="text-gray-500 fw-semibold">{{
                            product.quantity
                          }}</span>
                        </td>
                        <td>
                          <span class="text-gray-500 fw-semibold">{{
                            formatCurrency(product.price)
                          }}</span>
                        </td>
                        <td>
                          <span class="text-gray-500 fw-bold">{{
                            formatCurrency(product.price * product.quantity)
                          }}</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <!--end::Body-->
            </div>
            <!--end::Products-->
          </div>
          <!--end::Col-->

          <!--begin::Col-->
          <div class="col-md-4">
            <!--begin::Customer-->
            <div class="card mb-5 mb-xl-8">
              <!--begin::Header-->
              <div class="card-header border-0 pt-5">
                <h3 class="card-title align-items-start flex-column">
                  <span class="card-label fw-bold fs-3 mb-1">{{
                    $t("client")
                  }}</span>
                </h3>
              </div>
              <!--end::Header-->

              <!--begin::Body-->
              <div class="card-body pt-3">
                <div class="d-flex flex-column">
                  <div class="d-flex align-items-center mb-7">
                    <div class="symbol symbol-50px symbol-circle me-5">
                      <span class="symbol-label bg-light-success">
                        <span class="fs-2 text-success">{{
                          getInitials(order.client.username)
                        }}</span>
                      </span>
                    </div>
                    <div class="flex-grow-1">
                      <span class="text-gray-800 fw-bold fs-4">{{
                        order.client.username
                      }}</span>
                      <span class="d-block fw-semibold">{{
                        order.client.phone
                      }}</span>
                    </div>
                  </div>

                  <div class="separator separator-dashed my-5"></div>

                  <div class="d-flex flex-column">
                    <div class="d-flex align-items-center py-2">
                      <span class="bullet bg-primary me-3"></span>
                      <span class="text-gray-700 fw-semibold"
                        >{{ $t("clientID") }}:</span
                      >
                      <span class="text-gray-800 fw-bold ms-auto">{{
                        order.client.id
                      }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <!--end::Body-->
            </div>
            <!--end::Customer-->

            <!--begin::Order summary-->
            <div class="card mb-5 mb-xl-8">
              <!--begin::Header-->
              <div class="card-header border-0 pt-5">
                <h3 class="card-title align-items-start flex-column">
                  <span class="card-label fw-bold fs-3 mb-1">{{
                    $t("orderSummary")
                  }}</span>
                </h3>
              </div>
              <!--end::Header-->

              <!--begin::Body-->
              <div class="card-body pt-3">
                <div class="table-responsive">
                  <table
                    class="table table-row-dashed table-row-gray-200 align-middle gs-0 gy-4"
                  >
                    <tbody>
                      <tr>
                        <td class="">{{ $t("subtotal") }}</td>
                        <td class="text-end fw-bold">
                          {{ formatCurrency(order.subtotal) }}
                        </td>
                      </tr>
                      <tr>
                        <td class="">{{ $t("discount") }}</td>
                        <td class="text-end fw-bold text-danger">
                          - {{ formatCurrency(order.discount) }}
                        </td>
                      </tr>
                      <tr>
                        <td class="">{{ $t("delivery") }}</td>
                        <td class="text-end fw-bold">
                          {{ formatCurrency(order.delivery) }}
                        </td>
                      </tr>
                      <tr class="border-top">
                        <td class="fs-4 fw-bold">{{ $t("total") }}</td>
                        <td class="text-end fs-4 fw-bold text-success">
                          {{
                            formatCurrency(
                              order.total - order.discount + order.delivery,
                            )
                          }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div class="d-flex flex-stack pt-10">
                  <router-link
                    :to="`/apps/items/one/print/${route.params.id}`"
                    class="btn btn-primary flex-grow-1"
                  >
                    {{ $t("printInvoice") }}
                  </router-link>
                </div>
              </div>
              <!--end::Body-->
            </div>
            <!--end::Order summary-->
          </div>
          <!--end::Col-->
        </div>
      </div>
      <!--end::Card body-->
    </div>
    <!--end::Card-->
  </div>
  <!--end::Container-->
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";

const route = useRoute();
const loading = ref(true);
const order = ref(null);
const { locale, t } = useI18n();

// Mock data - in a real app, you would fetch this from an API

// Format currency
const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EGP",
    minimumFractionDigits: 2,
  }).format(value);
};

// Format date
const formatDate = (dateString) => {
  const options = {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return new Date(dateString).toLocaleDateString("en-US", options);
};

// Get initials from name
const getInitials = (name) => {
  if (!name) return "";
  const parts = name.split(" ");
  let initials = "";
  for (let i = 0; i < Math.min(2, parts.length); i++) {
    initials += parts[i].charAt(0);
  }
  return initials;
};

// Fetch order data
const fetchOrder = async () => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/orders/${route.params.id}`,
      {
        headers: {
          "X-localization": locale.value, // or use locale.value if you have i18n setup
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }

    const result = await response.json();
    if (result.status && result.data) {
      order.value = result.data;
      loading.value = false;
    }
  } catch (error) {
    console.error("Error fetching data:", error);
    loading.value = false;
  }
};

onMounted(() => {
  fetchOrder();
});
</script>

<style scoped>
/* Custom styles can be added here if needed */
.card {
  box-shadow: 0px 0px 20px rgba(0, 0, 0, 0.05);
  border-radius: 12px;
}

.card-header {
  border-bottom: 1px solid #eff2f5;
}

.symbol-label {
  display: flex;
  align-items: center;
  justify-content: center;
}

.table-row-dashed > tbody > tr > td {
  border-bottom: 1px dashed #eff2f5;
}

.bg-light-primary {
  background-color: #f1faff;
}

.bg-light-success {
  background-color: #e8fff3;
}
</style>
