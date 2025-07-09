<template>
  <div class="flex justify-center gap-4 items-center">
    <button
      type="button"
      class="bg-blue-500 mx-auto my-4 flex justify-center rounded-md px-4 py-2 text-white font-semibold text-xl"
      @click="generatePDF"
    >
      طباعة الفاتورة
    </button>

    <div class="w-[100px] md:w-[300px]">
      <el-select v-model="devOption" placeholder="طرق التوصيل">
        <el-option
          v-for="item in devOptions"
          :key="item"
          :label="item"
          :value="item"
        />
      </el-select>
    </div>

    <button
      v-if="order"
      type="button"
      class="bg-green-500 mx-auto my-4 flex justify-center rounded-md px-4 py-2 text-white font-semibold text-xl"
      @click="showNotesModal = true"
    >
      إضافة ملاحظات
    </button>
  </div>
  <div
    v-if="!loading"
    style="direction: rtl"
    dir="rtl"
    class="invoice-container text-black bg-white p-5"
  >
    <!-- Logo and Company Name -->
    <div class="header">
      <img :src="'/logo.png'" alt="Company Logo" class="logo" />
      <div class="customer-info title" style="text-align: center">
        <h1 class="text-black">El-doc</h1>
        <p>مستلزمات الفنادق وتغليف الحلويات</p>
        <p>(إبداع في كل تفصيلة)</p>
        <h3 class="text-black">كود الفاتورة :{{ order.code }}</h3>
      </div>
      <div class="customer-info">
        <h3 class="text-black">معلومات العميل</h3>
        <div class="customer-body">
          <div><strong>الاسم:</strong> {{ order.client.username }}</div>
          <div><strong>عنوان:</strong> {{ order.client.address }}</div>
          <div><strong>رقم التليفون:</strong> {{ order.client.phone }}</div>
          <div><strong>كود العميل:</strong> {{ order.client.code }}</div>
          <div><strong>رقم الفاتورة خاص به:</strong> {{ order.rank }}</div>
        </div>
      </div>
    </div>

    <!-- Invoice Details -->
    <div class="invoice-details">
      <table>
        <thead>
          <tr>
            <th>كود الصنف</th>
            <th>اسم الصنف</th>
            <th>العدد</th>
            <th>السعر</th>
            <th>الاجمالى</th>
            <th>الحجم</th>
            <th>ملاحظات</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(product, index) in order.products" :key="index">
            <td>{{ product.code }}</td>
            <td>{{ product.name }}</td>
            <td>{{ product.quantity }}</td>
            <td>{{ product.price.toFixed(1) }} جنيه</td>
            <td>{{ (product.quantity * product.price).toFixed(1) }} جنيه</td>
            <td>{{ product.size || "لا يوجد" }}</td>
            <td>{{ product.note }}</td>
          </tr>
          <tr v-for="index in emptyRows" :key="index">
            <td v-for="i in 7" style="padding: 13px"></td>
          </tr>
          <tr style="border-top: 4px solid black; margin-top: 10px">
            <td colspan="3" style="font-size: 15px">اجمالى قيمة</td>
            <td colspan="4" style="font-weight: bold">
              {{ order.subtotal.toFixed(1) }} جنيه
            </td>
          </tr>
          <tr>
            <td colspan="3" style="font-size: 15px">خدمة التوصيل</td>
            <td colspan="4" style="font-weight: bold">
              {{
                order.delivery > 0
                  ? order.delivery.toFixed(1) + " جنيه"
                  : "مجاناً"
              }}
            </td>
          </tr>
          <tr>
            <td colspan="3" style="font-size: 15px">خصم نقدى</td>
            <td colspan="4" style="font-weight: bold">
              {{ order.discount.toFixed(1) }} جنيه
            </td>
          </tr>
          <tr>
            <td colspan="3" style="font-size: 15px">طرق التوصيل</td>
            <td colspan="4" style="font-weight: bold">
              {{ devOption }}
            </td>
          </tr>
          <tr>
            <td colspan="3" style="font-size: 15px">صافى القيمة</td>
            <td colspan="4" style="font-weight: bold">
              {{ order.total.toFixed(1) }} جنيه
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Invoice Footer -->
    <div class="invoice-footer">
      <div style="display: flex; justify-content: space-between">
        <div>
          <strong>تاريخ الفاتورة</strong>: <br />
          {{ formatDate(order.date) }}
        </div>
        <div style="display: flex; flex-direction: column; align-items: center">
          صفحة el-doc
          <qrcode clas="qr" text="https://www.el-doc.com/" />
        </div>
        <div>
          <h3 style="margin: 0; padding: 0; text-align: center">تواصل معنا:</h3>
          <div class="flex gap-1 items-center">
            <svg
              fill="#008000"
              width="15px"
              height="15px"
              viewBox="-1.66 0 740.824 740.824"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M630.056 107.658C560.727 38.271 468.525.039 370.294 0 167.891 0 3.16 164.668 3.079 367.072c-.027 64.699 16.883 127.855 49.016 183.523L0 740.824l194.666-51.047c53.634 29.244 114.022 44.656 175.481 44.682h.151c202.382 0 367.128-164.689 367.21-367.094.039-98.088-38.121-190.32-107.452-259.707m-259.758 564.8h-.125c-54.766-.021-108.483-14.729-155.343-42.529l-11.146-6.613-115.516 30.293 30.834-112.592-7.258-11.543c-30.552-48.58-46.689-104.729-46.665-162.379C65.146 198.865 202.065 62 370.419 62c81.521.031 158.154 31.81 215.779 89.482s89.342 134.332 89.311 215.859c-.07 168.242-136.987 305.117-305.211 305.117m167.415-228.514c-9.176-4.591-54.286-26.782-62.697-29.843-8.41-3.061-14.526-4.591-20.644 4.592-6.116 9.182-23.7 29.843-29.054 35.964-5.351 6.122-10.703 6.888-19.879 2.296-9.175-4.591-38.739-14.276-73.786-45.526-27.275-24.32-45.691-54.36-51.043-63.542-5.352-9.183-.569-14.148 4.024-18.72 4.127-4.11 9.175-10.713 13.763-16.07 4.587-5.356 6.116-9.182 9.174-15.303 3.059-6.122 1.53-11.479-.764-16.07-2.294-4.591-20.643-49.739-28.29-68.104-7.447-17.886-15.012-15.466-20.644-15.746-5.346-.266-11.469-.323-17.585-.323-6.117 0-16.057 2.296-24.468 11.478-8.41 9.183-32.112 31.374-32.112 76.521s32.877 88.763 37.465 94.885c4.587 6.122 64.699 98.771 156.741 138.502 21.891 9.45 38.982 15.093 52.307 19.323 21.981 6.979 41.983 5.994 57.793 3.633 17.628-2.633 54.285-22.19 61.932-43.616 7.646-21.426 7.646-39.791 5.352-43.617-2.293-3.826-8.41-6.122-17.585-10.714"
              />
            </svg>
            01157837580
          </div>
        </div>
      </div>
      <div style="text-align: center">
        <h2 class="text-black my-[10px]">
          شكرًا لثقتك في شركة El-Doc. نحن هنا لخدمتك دائمًا.
        </h2>
      </div>
    </div>
  </div>
  <el-dialog
    v-model="showNotesModal"
    title="إضافة ملاحظات للفاتورة"
    width="50%"
  >
    <el-input
      v-model="invoiceNotes"
      type="textarea"
      :rows="5"
      placeholder="أضف ملاحظاتك هنا..."
    />
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="showNotesModal = false">إلغاء</el-button>
        <el-button type="primary" @click="saveNotes"> حفظ الملاحظات </el-button>
      </span>
    </template>
  </el-dialog>
  <div v-if="loading" class="d-flex justify-content-center py-20">
    <span class="spinner-border text-primary"></span>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onDeactivated } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { format } from "date-fns";
import qrcode from "./QrCode.vue";
const formatDate = (dateString) => {
  if (!dateString) return "";
  // This will extract just the date part (YYYY-MM-DD) from the datetime string
  return dateString.split(" ")[0];
};

const devOptions = ref(["مناديب الدوك", "شحن محافظات خارجي"]);
const devOption = ref("استلام المعرض");

const emptyRows = computed(() => {
  const productCount = order.value?.products?.length || 0;
  // Ensure there are always at least 8 rows total (products + empty rows)
  return Math.max(0, 8 - productCount);
});
const { locale } = useI18n();
const route = useRoute();
const order = ref();
const loading = ref(true);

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
const generatePDF = async () => {
  handlePrint();
};

const showNotesModal = ref(false);
const invoiceNotes = ref("");

const saveNotes = () => {
  showNotesModal.value = false;
  // Here you could also save the notes to your backend if needed
};

const handlePrint = () => {
  const invoiceElement = document.querySelector(".invoice-container");
  const printWindow = window.open("", "", "width=800,height=600");

  // Create notes page HTML if notes exist
  const notesPage = invoiceNotes.value
    ? `
    <div style="page-break-before: always; padding: 20px; direction: rtl;">
      <h2 style="text-align: center; margin-bottom: 20px;">ملاحظات الفاتورة</h2>
      <div class="rounded-xl" style="border: 1px solid #000; min-height:100px; padding: 15px;border-radius:12px;">
        ${invoiceNotes.value.replace(/\n/g, "<br>")}
      </div>
      <div style="display:flex;algin-items:center;justify-content:center;margin-block:20px;gap:20px;">
        <img src="/logo.png" alt="Company Logo" class="logo " />
        </div>
        <p style="text-align:center; font-size: 16px;">
  نشكركم على ثقتكم في شركة El-Doc. نسعد دائمًا بخدمتكم وتلبية احتياجاتكم بأعلى جودة.
</p>
    </div>
  `
    : "";

  printWindow.document.write(`
    <!DOCTYPE html>
    <html dir="rtl">
      <head>
        <title>فاتورة ${order.value.code}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            direction: rtl;
          }
          .invoice-container {
            max-width: 800px;
            margin: auto;
            direction: rtl;
          }
          .logo { max-width: 150px; }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            direction: rtl;
          }
            .customer-info h3 {
            text-align: center;
            padding: 0;
            margin: 0 0 10px 0;
          }
          .title h3 {
            padding: 0;
            margin: 0;
          }
          .title p {
            font-size: 14px;
          }
          .customer-body div {
            margin: 5px;
            font-size: 12px;
          }
          .invoice-details {
            padding: 0 0 10px 0;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            direction: rtl;
          }
          table, th, td {
            border: 2px solid #000;
          }
          th, td {
            padding: 5px 0;
            text-align: center;
          }
          th {
            background-color: #f4f4f4;
          }
          td {
            font-size: 13px;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            direction: rtl;
          }
          @media print {
            body {
              -webkit-print-color-adjust: exact;
              direction: rtl !important;
            }
            .no-print {
              display: none !important;
            }
            .invoice-container {
              max-width: 100% !important;
              direction: rtl !important;
            }
              #header,
               #footer,
                #nav {
               display: none !important;
              }
            html {
              direction: rtl !important;
            }
          }
          .notes-page {
            page-break-before: always;
            padding: 20px;
          }
          .notes-content {
            border: 1px solid #000;
            padding: 15px;
            min-height: 200px;
            white-space: pre-wrap;
          }
        </style>
      </head>
      <body>
        ${invoiceElement.innerHTML}
        ${notesPage}
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.close();
            }, 200);
          };
        <\/script>
      </body>
    </html>
  `);
};

const handleKeyDown = (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "p") {
    event.preventDefault();
    handlePrint();
  }
};
onMounted(() => {
  fetchOrder();
  window.addEventListener("keydown", handleKeyDown);
});
onDeactivated(() => {
  window.removeEventListener("keydown", handleKeyDown);
});
</script>

<style scoped>
body {
  font-family: Arial, sans-serif;
  margin: 0;
}
.invoice-container {
  max-width: 800px;
  margin: auto;
  border-radius: 8px;
}
.logo {
  max-width: 150px;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.customer-info h3 {
  text-align: center;
  padding: 0;
  margin: 0;
  margin-bottom: 10px;
}
.title h3 {
  padding: 0;
  margin: 0;
}
.title p {
  font-size: 14px;
}
.customer-body div {
  margin: 5px;
  font-size: 12px;
}
.invoice-details {
  padding: 0 0 10px 0;
}
table {
  width: 100%;
  border-collapse: collapse;
}
table,
th,
td {
  border: 2px solid #000;
}
th,
td {
  padding: 5px 0;
  text-align: center;
}
th {
  background-color: #f4f4f4;
}
td {
  font-size: 13px;
}
.total {
  margin-top: 20px;
  text-align: right;
  font-weight: bold;
}
</style>
