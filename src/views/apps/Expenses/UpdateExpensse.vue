<template>
  <div class="">
    <el-card v-if="!loading" class="mx-auto">
      <h2 class="text-xl text-center font-bold">{{ $t("updateExpense") }}</h2>

      <el-form
        ref="expenseForm"
        :model="formData"
        :rules="rules"
        label-position="top"
        @submit.prevent="onSubmitUpdate"
      >
        <!-- Type Field -->
        <el-form-item label="Type" prop="type">
          <el-input
            v-model="formData.type"
            placeholder="Enter expense type"
            class="w-full"
          />
        </el-form-item>

        <!-- Amount Field -->
        <el-form-item label="Amount" prop="amount">
          <el-input-number
            v-model="formData.amount"
            :min="0"
            :step="1"
            controls-position="right"
            class="w-full"
          />
        </el-form-item>

        <!-- Notes Field -->
        <el-form-item label="Notes" prop="notes">
          <el-input
            v-model="formData.notes"
            type="textarea"
            :rows="3"
            placeholder="Add any notes about this expense"
          />
        </el-form-item>

        <!-- Date Field -->
        <el-form-item label="Date" prop="date">
          <el-date-picker
            v-model="formData.date"
            type="date"
            placeholder="Pick a date"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            class="w-full"
          />
        </el-form-item>

        <!-- Submit Button -->
        <el-form-item class="text-center">
          <el-button
            type="primary"
            native-type="submit"
            :loading="submitting"
            class="w-full"
          >
            {{ $t("updateExpense") }}
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <div v-else class="w-full h-screen grid place-items-center">
      <el-icon :size="48" class="is-loading">
        <Loading />
      </el-icon>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { ElMessage } from "element-plus";
import { Loading } from "@element-plus/icons-vue";
import { offlineFetch } from "@/utils/offlineFetchQueue.js";

const router = useRouter();
const route = useRoute();
const loading = ref(true);
const submitting = ref(false);
const expenseForm = ref(null);

const formData = reactive({
  type: "",
  amount: 0,
  notes: "",
  date: "",
});

// Validation rules
const rules = {
  type: [
    {
      required: true,
      message: "Please enter expense type",
      trigger: "blur",
    },
  ],
  amount: [
    { required: true, message: "Please enter amount", trigger: "blur" },
    {
      validator: (rule, value, callback) => {
        if (value <= 0) {
          callback(new Error("Amount must be greater than 0"));
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  date: [{ required: true, message: "Please select date", trigger: "change" }],
};

// Fetch expense details on mount
onMounted(async () => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/expenses/${route.params.id}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    const data = await response.json();

    if (response.ok && data?.data) {
      const expense = data.data;

      formData.type = expense.type || "";
      formData.amount = Number(expense.amount) || 0;
      formData.notes = expense.notes || "";
      formData.date = expense.date || "";

      loading.value = false;
    } else {
      throw new Error(data?.message || "Failed to fetch expense");
    }
  } catch (error) {
    ElMessage.error(error.message);
    loading.value = false;
  }
});

// Submit update function
const onSubmitUpdate = async () => {
  try {
    submitting.value = true;

    // Validate form
    await expenseForm.value.validate();

    // Prepare payload
    const payload = {
      ...formData,
      amount: Number(formData.amount),
    };

    const data = await offlineFetch({
      url: `${import.meta.env.VITE_APP_API_URL_NEW}/expenses/${route.params.id}`,
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify(payload),
    });

    if (navigator.onLine) {
      router.push({ name: "apps-expensses-all" });
    }

    // Make API request
    // const response = await fetch(
    //   `${import.meta.env.VITE_APP_API_URL_NEW}/expenses/${route.params.id}`,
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
    //   ElMessage.success(data.message || "Expense updated successfully");
    //   router.push({ name: "apps-expensses-all" });
    // } else {
    //   throw new Error(data?.message || "Failed to update expense");
    // }
  } catch (error) {
    ElMessage.error(error.message || "Something went wrong");
  } finally {
    submitting.value = false;
  }
};
</script>

<style scoped>
.el-form-item {
  margin-bottom: 22px;
}
</style>
