<template>
    <div class="goods-container">
        <div class="header-section">
            <h1 class="page-title">商品档案管理</h1>
            <div class="action-bar">
                <el-button type="primary" :icon="Plus" @click="openAddDialog">新增商品</el-button>
                <div class="search-box">
                    <el-input 
                        v-model="searchName" 
                        placeholder="搜索商品名称..." 
                        @keyup.enter="handleSearch"
                        :prefix-icon="Search" 
                        clearable
                        @clear="handleSearch"
                    >
                        <template #append>
                            <el-button :icon="Search" @click="handleSearch" />
                        </template>
                    </el-input>
                </div>
            </div>
        </div>

        <el-table 
            :data="tableData" 
            style="width: 100%" 
            v-loading="loading" 
            border
            stripe
        >
            <el-table-column prop="productCode" label="商品编码" width="150" />
            <el-table-column prop="productName" label="商品名称" min-width="150" />
            <el-table-column prop="typeId" label="所属分类ID" min-width="120" />
            <el-table-column prop="price" label="单价" width="120" />
            <el-table-column prop="unit" label="单位" width="100" />
            <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
            <el-table-column fixed="right" label="操作" width="180" align="center">
                <template #default="scope">
                    <el-button link type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
                    <el-button link type="primary" size="small" @click="handleView(scope.row)">查看</el-button>
                    <el-button link type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>

         <div class="pagination-container">
            <el-pagination
                v-model:current-page="currentPage"
                v-model:page-size="pageSize"
                :page-sizes="[10, 20, 50, 100]"
                layout="total, sizes, prev, pager, next, jumper"
                :total="total"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
            />
        </div>

        <!-- Add/Edit Dialog -->
        <el-dialog
            v-model="dialogVisible"
            :title="isEdit ? '修改商品' : '新增商品'"
            width="500px"
            center
            destroy-on-close
            class="custom-dialog"
        >
            <el-form 
                ref="ruleFormRef" 
                :model="ruleForm" 
                :rules="rules"
                label-width="100px"
                class="dialog-form"
            >
                <el-form-item label="商品编码" prop="productCode">
                    <el-input v-model="ruleForm.productCode" placeholder="请输入商品编码" />
                </el-form-item>
                <el-form-item label="商品名称" prop="productName">
                    <el-input v-model="ruleForm.productName" placeholder="请输入商品名称" />
                </el-form-item>
                <el-form-item label="分类ID" prop="typeId">
                    <el-input v-model="ruleForm.typeId" placeholder="请输入分类ID" />
                </el-form-item>
                <el-form-item label="单价" prop="price">
                    <el-input-number v-model="ruleForm.price" :precision="2" :step="0.1" :min="0" style="width: 100%" />
                </el-form-item>
                <el-form-item label="单位" prop="unit">
                    <el-input v-model="ruleForm.unit" placeholder="请输入单位 (如: 个, 箱)" />
                </el-form-item>
                <el-form-item label="描述" prop="description">
                    <el-input v-model="ruleForm.description" placeholder="请输入商品描述" type="textarea" :rows="2" />
                </el-form-item>
            </el-form>
             <template #footer>
                <div class="dialog-footer">
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="submitForm(ruleFormRef)" :loading="submitting">
                        {{ isEdit ? '确定修改' : '确定新增' }}
                    </el-button>
                </div>
            </template>
        </el-dialog>

        <!-- View Dialog -->
        <el-dialog
            v-model="viewVisible"
            title="商品详情"
            width="500px"
            center
            destroy-on-close
            class="custom-dialog"
        >
            <div class="detail-content">
                <el-descriptions :column="1" border>
                    <el-descriptions-item label="商品编码">{{ currentGoods.productCode }}</el-descriptions-item>
                    <el-descriptions-item label="商品名称">{{ currentGoods.productName }}</el-descriptions-item>
                    <el-descriptions-item label="分类ID">{{ currentGoods.typeId }}</el-descriptions-item>
                    <el-descriptions-item label="单价">{{ currentGoods.price }}</el-descriptions-item>
                    <el-descriptions-item label="单位">{{ currentGoods.unit }}</el-descriptions-item>
                    <el-descriptions-item label="描述">{{ currentGoods.description }}</el-descriptions-item>
                </el-descriptions>
            </div>
             <template #footer>
                <div class="dialog-footer">
                    <el-button @click="viewVisible = false">关闭</el-button>
                </div>
            </template>
        </el-dialog>

    </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue';
import { getGoods, getGoodsDetail, addGoods, updateGoods, delGoods } from '@/api/goods';
import type { Goods } from '@/api/goods';
import { Search, Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { ElButton, FormInstance, FormRules } from 'element-plus';

const tableData = ref<Goods[]>([]);
const loading = ref(false); 
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const searchName = ref("");

const dialogVisible = ref(false);
const submitting = ref(false);
const isEdit = ref(false);
const editId = ref("");
const viewVisible = ref(false);

interface RuleForm {
    productCode: string;
    productName: string;
    typeId: string;
    price: number;
    unit: string;
    description: string;
}

const ruleFormRef = ref<FormInstance>();
const ruleForm = reactive<RuleForm>({
    productCode: '',
    productName: '',
    typeId: '',
    price: 0,
    unit: '',
    description: ''
});

const rules = reactive<FormRules<RuleForm>>({
    productCode: [{ required: true, message: '请输入商品编码', trigger: 'blur' }],
    productName: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
    typeId: [{ required: true, message: '请输入分类ID', trigger: 'blur' }],
    price: [{ required: true, message: '请输入单价', trigger: 'blur' }],
});

const getInfo = async () => {
    loading.value = true;
    try {
        const response = await getGoods(currentPage.value, pageSize.value, searchName.value);
        // Assuming structure response.data.data.records for list and response.data.data.total for count 
        // Based on previous files it might be deeply nested or direct. 
        // Let's assume standard response based on `getGoods` in API file returning `instance.get(...)`.
        // Inspecting other files `GoodsTypeView`, it used `response.data`.
        // `GoodsView` previously used `response.data.data`.
        // Let's look at the screenshot for /product/list. It returns `data` -> `records` (array), `total`, `current`, `size`.
        
        const res = response.data;
        if (res.code === 0 || res.code === 200) { 
             // Note: wrapper might be code=0, but inside data is Page object.
             // Looking at api screenshot: code: integer(int32), data: IPageProduct.
             // IPageProduct has records, total, etc.
             const pageData = res.data; 
             tableData.value = pageData.records || [];
             total.value = pageData.total || 0;
        } else {
             ElMessage.error(res.msg || "获取列表失败");
        }
    } catch (error) {
        console.error("获取商品数据失败:", error);
        ElMessage.error("获取数据失败");
    } finally {
        loading.value = false;
    }
};

const handleSearch = () => {
    currentPage.value = 1;
    getInfo();
};

const handleSizeChange = (val: number) => {
    pageSize.value = val;
    getInfo();
}
const handleCurrentChange = (val: number) => {
    currentPage.value = val;
    getInfo();
}

const openAddDialog = () => {
    isEdit.value = false;
    editId.value = "";
    dialogVisible.value = true;
    if (ruleFormRef.value) ruleFormRef.value.resetFields();
    // Default values
    ruleForm.price = 0;
}

const handleEdit = (row: Goods) => {
    isEdit.value = true;
    editId.value = row.id;
    dialogVisible.value = true;
    if (ruleFormRef.value) ruleFormRef.value.resetFields();
    
    // Assign values
    ruleForm.productCode = row.productCode;
    ruleForm.productName = row.productName;
    ruleForm.typeId = row.typeId;
    ruleForm.price = row.price;
    ruleForm.unit = row.unit;
    ruleForm.description = row.description;
}

const submitForm = async (formEl: FormInstance | undefined) => {
    if (!formEl) return;
    try {
        await formEl.validate();
        submitting.value = true;

        const params = { ...ruleForm };
        
        let response;
        if (isEdit.value) {
            response = await updateGoods({ ...params, id: editId.value });
        } else {
            response = await addGoods(params);
        }

        const { data } = response;
        if (data.code === 0 || data.code === 200) {
            ElMessage.success(isEdit.value ? '修改成功' : '添加成功');
            dialogVisible.value = false;
            getInfo();
        } else {
            ElMessage.error(data.msg || '操作失败');
        }
    } catch (error) {
        console.error(error);
         if (!(error instanceof Error) || !error.message.includes('Validation')) {
             ElMessage.error('请求失败');
         }
    } finally {
        submitting.value = false;
    }
}

// 详情
const currentGoods = ref<Goods>({
    id: '',
    productCode: '',
    productName: '',
    typeId: '',
    price: 0,
    unit: '',
    description: '',
});

const handleView = async (row: Goods) => {
    try {
        const { data } = await getGoodsDetail(row.id);
        if (data.code === 0) {
            currentGoods.value = data.data;
            viewVisible.value = true;
        } else {
             ElMessage.error('获取详情失败');
        }
    } catch (e) {
        console.error(e);
        ElMessage.error('请求详情失败');
    }
}

const handleDelete = (row: Goods) => {
    ElMessageBox.confirm(
        `确认删除商品 "${row.productName}" 吗？`,
        '删除确认',
        { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' }
    ).then(async () => {
        try {
            const { data } = await delGoods(row.id);
            if (data.code === 0 || data.code === 200) {
                ElMessage.success('删除成功');
                getInfo();
            } else {
                ElMessage.error(data.msg || '删除失败');
            }
        } catch (e) {
            ElMessage.error('删除请求失败');
        }
    }).catch(() => {});
}

onMounted(() => {
    getInfo();
});
</script>

<style scoped>
.goods-container {
    padding: 20px;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 12px 0 rgba(0,0,0,0.05);
    height: calc(100vh - 100px);
    display: flex;
    flex-direction: column;
}

.header-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 20px;
    border-bottom: 1px solid #EBEEF5;
}

.page-title {
    font-size: 20px;
    font-weight: 600;
    color: #303133;
    margin: 0;
}

.action-bar {
    display: flex;
    gap: 16px;
    align-items: center;
}

.search-box {
    width: 280px;
}

.pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
}

.custom-dialog {
    border-radius: 8px;
}

.dialog-form {
    padding: 10px 20px;
}
</style>