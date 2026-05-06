<template>
  <div class="pagination-wrapper" v-if="total > 0">
    <el-pagination
      v-model:current-page="currentPageModel"
      v-model:page-size="pageSizeModel"
      :total="total"
      :page-sizes="pageSizes"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="handleSizeChange"
      @current-change="handlePageChange"
    />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  total: { type: Number, required: true },
  page: { type: Number, default: 1 },
  pageSize: { type: Number, default: 10 },
  pageSizes: { type: Array, default: () => [10] }
});

const emit = defineEmits(['update:page', 'update:pageSize', 'change']);

const currentPageModel = ref(props.page);
const pageSizeModel = ref(props.pageSize);

// 同步外部属性变化到内部
watch(() => props.page, (val) => { currentPageModel.value = val; });
watch(() => props.pageSize, (val) => { pageSizeModel.value = val; });

function handlePageChange(page) {
  emit('update:page', page);
  emit('change', { page, pageSize: pageSizeModel.value });
}

function handleSizeChange(size) {
  emit('update:pageSize', size);
  emit('change', { page: 1, pageSize: size });
  currentPageModel.value = 1; // 重置页码
}
</script>

<style scoped>
.pagination-wrapper {
  margin-top: 15px;
  display: flex;
  justify-content: flex-end;
}
</style>