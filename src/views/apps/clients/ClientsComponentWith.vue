<template>
  <div class="card">
    <div class="card-header border-0 pt-6">
      <!-- Search Bar -->
      <div
        :class="locale === 'ar' ? 'flex-row-reverse' : ''"
        class="d-flex align-items-center position-relative my-1"
      >
        <KTIcon
          icon-name="magnifier"
          icon-class="fs-1 position-absolute ms-6"
        />
        <input
          type="text"
          v-model="search"
          @input="debouncedSearch"
          class="form-control form-control-solid w-250px ps-15"
          :placeholder="$t('searchClients')"
        />
      </div>

      <!-- Toolbar -->
      <div class="card-toolbar">
        <div
          v-if="!selectedIds.length"
          class="d-flex py-2 justify-content-end"
          data-kt-customer-table-toolbar="base"
        >
          <button
            type="button"
            @click="showSearchModal = true"
            class="btn btn-primary"
          >
            <KTIcon icon-name="plus" icon-class="fs-2" />
            {{ $t("addClient") }}
          </button>
        </div>
        <div
          v-else
          class="d-flex justify-content-end align-items-center"
          data-kt-customer-table-toolbar="selected"
        >
          <!-- <div class="fw-bold me-5">
            <span class="me-2">{{ selectedIds.length }}</span>
            {{ $t("selected") }}
          </div>
          <button
            type="button"
            class="btn btn-danger"
            @click="deleteSelectedArtists"
          >
            {{ $t("deleteSelected") }}
          </button> -->
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="card-body pt-0">
      <Datatable
        @on-sort="sort"
        @on-items-select="onItemSelect"
        :data="tableData"
        :header="tableHeader"
        :enable-items-per-page-dropdown="false"
        :checkbox-enabled="true"
        checkbox-label="id"
        ref="pdfTable"
        :loading="load"
        :totalPages="Number(dataVal)"
        @page-change="fetching"
      >
        <!-- Name Column -->
        <template v-slot:username="{ row: artist }">{{
          artist.username
        }}</template>
        <template v-slot:phone="{ row: artist }">{{ artist.phone }}</template>
        <template v-slot:orders="{ row: artist }">{{
          artist.number_orders
        }}</template>
        <template v-slot:code="{ row: artist }">{{ artist.code }}</template>
        <template v-slot:total_spent="{ row: artist }">{{
          artist.total_spent
        }}</template>
        <template v-slot:total_paid="{ row: artist }">{{
          artist.total_paid
        }}</template>
        <template v-slot:total_due="{ row: artist }">{{
          artist.total_due
        }}</template>
        <template v-slot:number_orders="{ row: artist }">{{
          artist.number_orders
        }}</template>
        <!-- Actions Column -->
        <template v-slot:actions="{ row: artist }">
          <a
            href="#"
            class="btn btn-sm btn-light btn-active-light-primary"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            {{ $t("actions") }}
            <KTIcon icon-name="down" icon-class="fs-5 m-0" />
          </a>
          <div
            class="dropdown-menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-600 menu-state-bg-light-primary fw-semibold fs-7 w-125px py-4"
            aria-labelledby="dropdownMenuButton"
          >
            <div class="menu-item px-3">
              <router-link
                class="menu-link px-3 w-full"
                :to="`/users/${artist.id}`"
              >
                {{ $t("show") }}
              </router-link>
            </div>
            <div class="menu-item px-3">
              <a @click="allowCredit(artist.id)" class="menu-link px-3">{{
                $t("allowCredit")
              }}</a>
            </div>
            <div class="menu-item px-3">
              <a @click="allowCreditPdf(artist.id)" class="menu-link px-3">{{
                $t("downlaodPdf")
              }}</a>
            </div>
          </div>
        </template>
      </Datatable>
    </div>
    <ClientSearchModal v-model="showSearchModal" @new="newData" />
  </div>
</template>

<script setup>
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import { ref, watch, onMounted, computed } from "vue";
import { Dropdown } from "bootstrap";
import { useI18n } from "vue-i18n";
import { useFetch } from "@vueuse/core";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import Datatable from "@/components/kt-datatable/KTDataTableV2.vue";
import { useRouter } from "vue-router";
import ClientSearchModal from "./addClientWith.vue";

const router = useRouter();
const load = ref(false);
const selectedIds = ref([]);
const search = ref("");
const tableData = ref([]);
const initArtists = ref([]);
const { locale } = useI18n();
const dataVal = ref();
const initaialdataVal = ref();
const showSearchModal = ref(false);

// Sorting state
const sortField = ref("");
const sortOrder = ref(""); // 'asc' or 'desc'

// Table header configuration
const tableHeader = ref([
  {
    columnName: "username",
    columnLabel: "username",
    sortEnabled: true,
    columnWidth: 175,
  },
  {
    columnName: "phone",
    columnLabel: "phone",
    sortEnabled: true,
    columnWidth: 175,
  },
  {
    columnName: "code",
    columnLabel: "code",
    sortEnabled: true,
    columnWidth: 175,
  },
  {
    columnName: "total_spent",
    columnLabel: "total_spent",
    sortEnabled: true,
    columnWidth: 175,
  },
  {
    columnName: "total_paid",
    columnLabel: "total_paid",
    sortEnabled: true,
    columnWidth: 175,
  },
  {
    columnName: "total_due",
    columnLabel: "total_due",
    sortEnabled: true,
    columnWidth: 175,
  },
  {
    columnName: "number_orders",
    columnLabel: "number_orders",
    sortEnabled: true,
    columnWidth: 175,
  },
  {
    columnName: "Actions",
    columnLabel: "actions",
    sortEnabled: false,
    columnWidth: 120,
  },
]);

// Watch for changes in search, sortField, or sortOrder
watch([search, sortField, sortOrder, locale], () => {
  fetching(1); // Reset to first page when any filter/sort changes
});

// Handle sorting
const sort = async ({ label, order }) => {
  sortField.value = label;
  sortOrder.value = order;
};

// Debounced search handler
const debouncedSearch = debounce(() => {
  fetching(1); // Reset to first page when searching
}, 300);

// Fetch artists with pagination, search, and sorting
const fetching = async (page = 1) => {
  try {
    load.value = true;

    // Build the API URL with query parameters
    let url = `${import.meta.env.VITE_APP_API_URL_NEW}/clients/all/allow-credit?page=${page}`;

    // Add search parameter if search term exists
    if (search.value.length > 0) {
      url += `&search=${encodeURIComponent(search.value.toLowerCase())}`;
    }

    // Add sorting parameters if sort is active
    if (sortField.value && sortOrder.value) {
      url += `&ordertype=${sortField.value}&order=${sortOrder.value}`;
    }

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "X-localization": locale.value,
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error response:", response.status, errorData);
      if (response.status === 401) {
        localStorage.removeItem("authToken");
        router.replace("/");
      }
      throw new Error(errorData.message || "Failed to fetch artists");
    }

    const data = await response.json();
    tableData.value = [...data.data.data];
    initArtists.value = [...tableData.value];
    dataVal.value = data.data.meta.total;
    initaialdataVal.value = dataVal.value;

    load.value = false;
  } catch (error) {
    load.value = false;
    console.error("Error fetching data:", error);
    Swal.fire({
      title: "Error!",
      text: error.message || "Failed to fetch artists",
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  }
};

const allowCredit = async (id) => {
  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: "You are about to Allow this client.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, Allow Credit it!",
    cancelButtonText: "No, cancel!",
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/clients/${id}/allow-credit`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to allow clients");
      }

      // Refresh the table after deletion
      await fetching();

      Swal.fire({
        title: "allowed!",
        text: "The clients has been allow successfully.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      console.error("Error allow clients:", error);
      Swal.fire({
        title: "Error!",
        text: error.message || "Failed to delete the clients",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};

// Delete multiple artists
const deleteSelectedArtists = async () => {
  if (!selectedIds.value.length) return;

  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: `You are about to delete ${selectedIds.value.length} clients.`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete them!",
    cancelButtonText: "No, cancel!",
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      // Delete all selected artists in parallel
      const deletePromises = selectedIds.value.map((id) =>
        fetch(`${import.meta.env.VITE_APP_API_URL_NEW}/clients/${id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        }),
      );

      const responses = await Promise.all(deletePromises);

      // Check if any deletion failed
      const failedDeletions = responses.filter((response) => !response.ok);
      if (failedDeletions.length > 0) {
        const errorData = await failedDeletions[0].json();
        throw new Error(errorData.message || "Failed to delete some clients.");
      }

      // Refresh the table after deletion
      await fetching();

      // Clear the selected IDs
      selectedIds.value = [];

      Swal.fire({
        title: "Deleted!",
        text: "The selected clients have been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      console.error("Error deleting selected clients:", error);
      Swal.fire({
        title: "Error!",
        text: error.message || "Failed to delete some clients",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};

// Handle item selection
const onItemSelect = (selectedItems) => {
  selectedIds.value = selectedItems;
};

// Initialize dropdowns
onMounted(() => {
  const dropdownElements = document.querySelectorAll(
    '[data-bs-toggle="dropdown"]',
  );
  dropdownElements.forEach((element) => {
    new Dropdown(element);
  });

  // Fetch initial data
  fetching();
});

const { t } = useI18n();

const generatePdf = async (clientData) => {
  // Load the Arabic font
  const fontPath = "/fonts/Amiri-Regular.ttf"; // Make sure this path is correct
  const fontResponse = await fetch(fontPath);
  const fontBlob = await fontResponse.blob();
  const fontArrayBuffer = await fontBlob.arrayBuffer();

  // Create a new PDF document
  const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });

  // Add Arabic font
  doc.addFileToVFS("Amiri-Regular.ttf", arrayBufferToBase64(fontArrayBuffer));
  doc.addFont("Amiri-Regular.ttf", "Amiri", "normal");
  doc.setFont("Amiri", "normal");

  // Document title in Arabic only
  doc.setFontSize(16);
  doc.text("تقرير ائتمان العميل", 105, 20, { align: "center" });

  // Client information table (Arabic only)
  autoTable(doc, {
    startY: 30,
    body: [
      [`${clientData.username}`, "اسم العميل"],
      [clientData.code, "كود العميل"],
      [Number(clientData.total_spent).toLocaleString(), "إجمالي المشتريات"],
      [Number(clientData.total_paid).toLocaleString(), "إجمالي المدفوع"],
      [Number(clientData.total_due).toLocaleString(), "إجمالي المستحق"],
    ],
    styles: {
      font: "Amiri",
      fontStyle: "normal",
      halign: "right",
      cellPadding: 5,
    },
    margin: { left: 14, right: 14 },
  });

  // Orders table (Arabic only)
  const data = ref([]);
  if (clientData.orders.length >= clientData.payments.length) {
    data.value = clientData.orders.map((order, index) => {
      const payment = clientData.payments[index] || {}; // Ensure we don't get undefined

      return [
        payment.payment_date || "-",
        payment.payment_method || "-",
        Number(payment.amount).toLocaleString() === "NaN"
          ? "-"
          : Number(payment.amount).toLocaleString() || "-",
        Number(order.total).toLocaleString() === "NaN"
          ? "-"
          : Number(order.total).toLocaleString() || "-",
        order.date,
        order.code,
      ];
    });
  } else {
    data.value = clientData.payments.map((payment, index) => {
      const order = clientData.orders[index] || {}; // Ensure we don't get undefined

      return [
        payment.payment_date || "-",
        payment.payment_method || "-",
        Number(payment.amount).toLocaleString() === "NaN"
          ? "-"
          : Number(payment.amount).toLocaleString() || "-",
        Number(order.total).toLocaleString() === "NaN"
          ? "-"
          : Number(order.total).toLocaleString() || "-",
        order.date || "-",
        order.code || "-",
      ];
    });
  }

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 20,
    head: [
      ["تاريخ الدفع", "الطريقة", "تم الدفع", "الإجمالي", "التاريخ", "الكود"],
    ],
    body: [
      ...data.value, // The actual client orders/payments data
      ["-", "-", "إجمالي المدفوع", "إجمالي المشتريات", "-", "-", "-"], // Add a row with labels for the totals
      [
        "-",
        "-",
        Number(clientData.total_paid).toLocaleString() || "-",
        Number(clientData.total_spent).toLocaleString() || "-",
        "-",
        "-",
        "-",
      ], // Add a row for actual totals (formatted numbers)
      [
        // This is the balance row that should span multiple columns
        {
          content: Number(clientData.total_due).toLocaleString() || "-",
          styles: { halign: "center", fontSize: 20, textColor: [255, 0, 0] },
        },
        {
          content: "الرصيد",
          colSpan: 5,
          styles: { halign: "center", fontSize: 24, textColor: [0, 0, 0] },
        },
      ],
    ],
    styles: {
      font: "Amiri",
      fontStyle: "normal",
      halign: "center",
    },
    headStyles: {
      fillColor: [41, 128, 185],
      textColor: [255, 255, 255],
    },
    columnStyles: {
      0: {
        halign: "center",
        cellPadding: 3,
        lineWidth: 0.1,
        lineColor: [0, 0, 0],
      }, // Add line for first column
      1: {
        halign: "center",
        cellPadding: 3,
        lineWidth: 0.1,
        lineColor: [0, 0, 0],
      }, // Add line for second column
      2: {
        halign: "center",
        cellPadding: 3,
        lineWidth: 0.1,
        lineColor: [0, 0, 0],
      }, // Add line for third column
      3: {
        halign: "center",
        cellPadding: 3,
        lineWidth: 0.1,
        lineColor: [0, 0, 0],
      }, // Add line for fourth column
      4: {
        halign: "center",
        cellPadding: 3,
        lineWidth: 0.1,
        lineColor: [0, 0, 0],
      }, // Add line for fifth column
      5: {
        halign: "center",
        cellPadding: 3,
        lineWidth: 0.1,
        lineColor: [0, 0, 0],
      }, // Add line for sixth column
    },
    margin: { left: 14, right: 14 },
    didParseCell: function (data) {
      // Last two rows (summary rows)
      if (data.row.index === data.table.body.length - 3) {
        // Yellow background (RGB: 245, 158, 11 - Tailwind's yellow-500)
        data.cell.styles.fillColor = [245, 158, 11];
        data.cell.styles.textColor = [0, 0, 0];
      }
      if (data.row.index === data.table.body.length - 2) {
        // Yellow background (RGB: 245, 158, 11 - Tailwind's yellow-500)
        data.cell.styles.fillColor = [255, 255, 255];
        data.cell.styles.textColor = [0, 128, 0];
      }
      if (data.row.index === data.table.body.length - 1) {
        // Yellow background (RGB: 245, 158, 11 - Tailwind's yellow-500)
        data.cell.styles.fillColor = [245, 158, 11];
      }
    },
  });

  // Save the PDF with Arabic title
  doc.save(`تقرير_ائتمان_العميل_${clientData.code}.pdf`);
};

// Helper function to convert ArrayBuffer to Base64
function arrayBufferToBase64(buffer) {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

const allowCreditPdf = async (id) => {
  const confirmResult = await Swal.fire({
    title: locale.value === "ar" ? "هل أنت متأكد؟" : "Are you sure?",
    text:
      locale.value === "ar"
        ? "أنت على وشك تحميل ملف PDF لهذا العميل."
        : "You are about to download this client pdf.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText:
      locale.value === "ar" ? "نعم، قم بالتحميل!" : "Yes, download Credit pdf!",
    cancelButtonText: locale.value === "ar" ? "لا، إلغاء!" : "No, cancel!",
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/clients/${id}/credit`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Failed to get client credit data",
        );
      }

      const data = await response.json();
      console.log(data.data);

      // Generate the PDF
      await generatePdf(data.data);

      Swal.fire({
        title: locale.value === "ar" ? "تم التحميل!" : "Downloaded!",
        text:
          locale.value === "ar"
            ? "تم تحميل ملف PDF بنجاح."
            : "The PDF has been downloaded successfully.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      console.error("Error generating PDF:", error);
      Swal.fire({
        title: locale.value === "ar" ? "خطأ!" : "Error!",
        text:
          error.message ||
          (locale.value === "ar"
            ? "فشل في إنشاء ملف PDF"
            : "Failed to generate PDF"),
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};

const newData = async () => {
  await fetching();
};
</script>
