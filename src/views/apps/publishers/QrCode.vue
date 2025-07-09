<template>
  <div>
    <img
      :src="qrCodeUrl"
      alt="QR Code"
      class="w-24"
      width="96px"
      height="96px"
      v-if="qrCodeUrl"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import QRCode from "qrcode";

const props = defineProps({
  text: {
    type: String,
    required: true,
  },
});

const qrCodeUrl = ref(null);

const generateQRCode = async (text) => {
  try {
    qrCodeUrl.value = await QRCode.toDataURL(text);
  } catch (error) {
    console.error("Error generating QR code:", error);
  }
};

watch(
  () => props.text,
  (newText) => {
    generateQRCode(newText);
  },
);

onMounted(() => {
  generateQRCode(props.text);
});
</script>
