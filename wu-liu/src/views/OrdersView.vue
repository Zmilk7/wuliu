<template>
    <div class="orders-container">
        <div class="header-section">
            <h1 class="page-title">销售订单管理</h1>
            <div class="action-bar">
                <el-button type="primary" :icon="Plus" @click="openAddDialog">新增订单</el-button>
                <div class="search-box">
                    <el-input 
                        v-model="searchName" 
                        placeholder="搜索订单编号..." 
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
            <el-table-column prop="orderCode" label="订单编号" width="180" />
            <el-table-column prop="customerName" label="客户名称" width="180" />
            <el-table-column prop="phone" label="联系电话" width="150" />
            <el-table-column prop="address" label="地址" min-width="200" />
            <el-table-column prop="orderDate" label="订单日期" width="180" />
            <el-table-column prop="totalAmount" label="总金额" width="120" />
            <el-table-column prop="status" label="状态" width="100" />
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
            :title="isEdit ? '修改订单' : '新增订单'"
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
                <el-form-item label="订单编号" prop="orderCode">
                    <el-input v-model="ruleForm.orderCode" placeholder="请输入订单编号" />
                </el-form-item>
                <el-form-item label="客户ID" prop="customerId">
                    <el-input v-model="ruleForm.customerId" placeholder="请输入客户ID" />
                </el-form-item>
                <el-form-item label="联系电话" prop="phone">
                    <el-input v-model="ruleForm.phone" placeholder="请输入联系电话" />
                </el-form-item>
                <el-form-item label="地址" prop="address">
                    <el-input v-model="ruleForm.address" placeholder="请输入地址" />
                </el-form-item>
                <el-form-item label="订单日期" prop="orderDate">
                    <el-input v-model="ruleForm.orderDate" type="datetime-local" placeholder="请选择订单日期" />
                </el-form-item>
                <el-form-item label="总金额" prop="totalAmount">
                    <el-input-number v-model="ruleForm.totalAmount" :precision="2" :step="0.1" :min="0" style="width: 100%" />
                </el-form-item>
                <el-form-item label="状态" prop="status">
                    <el-input v-model="ruleForm.status" placeholder="请输入状态" />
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
            title="订单详情"
            width="500px"
            center
            destroy-on-close
            class="custom-dialog"
        >
            <div class="detail-content">
                <el-descriptions :column="1" border>
                    <el-descriptions-item label="订单编号">{{ currentOrder.orderCode }}</el-descriptions-item>
                    <el-descriptions-item label="客户名称">{{ currentOrder.customerName }}</el-descriptions-item>
                    <el-descriptions-item label="客户ID">{{ currentOrder.customerId }}</el-descriptions-item>
                    <el-descriptions-item label="联系电话">{{ currentOrder.phone }}</el-descriptions-item>
                    <el-descriptions-item label="地址">{{ currentOrder.address }}</el-descriptions-item>
                    <el-descriptions-item label="订单日期">{{ currentOrder.orderDate }}</el-descriptions-item>
                    <el-descriptions-item label="总金额">{{ currentOrder.totalAmount }}</el-descriptions-item>
                    <el-descriptions-item label="状态">{{ currentOrder.status }}</el-descriptions-item>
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
import { getOrderList, getOrderDetail, addOrder, updateOrder, delOrder } from '@/api/orders';
import type { Order } from '@/api/orders';
import { Search, Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';

const tableData = ref<Order[]>([]);
const loading = ref(false); 
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const searchName = ref("");

const dialogVisible = ref(false);
const submitting = ref(false);
const isEdit = ref(false);
const editId = ref<string | number>("");
const viewVisible = ref(false);

interface RuleForm {
    orderCode: string;
    customerId: string;
    phone: string;
    address: string;
    orderDate: string;
    totalAmount: number;
    status: string;
}

const ruleFormRef = ref<FormInstance>();
const ruleForm = reactive<RuleForm>({
    orderCode: '',
    customerId: '',
    phone: '',
    address: '',
    orderDate: '',
    totalAmount: 0,
    status: ''
});

const rules = reactive<FormRules<RuleForm>>({
    orderCode: [{ required: true, message: '请输入订单编号', trigger: 'blur' }],
    customerId: [{ required: true, message: '请输入客户ID', trigger: 'blur' }],
    phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
    address: [{ required: true, message: '请输入地址', trigger: 'blur' }],
    orderDate: [{ required: true, message: '请选择订单日期', trigger: 'blur' }],
    totalAmount: [{ required: true, message: '请输入总金额', trigger: 'blur' }],
    status: [{ required: true, message: '请输入状态', trigger: 'blur' }],
});

const getInfo = async () => {
    loading.value = true;
    try {
        const response = await getOrderList({
            pageNo: currentPage.value,
            pageSize: pageSize.value
        });
        
        const res = response.data;
        if (res.code === 0 || res.code === 200) { 
             tableData.value = res.data.records || [];
             total.value = res.data.total || 0;
        } else {
             ElMessage.error(res.msg || "获取列表失败");
        }
    } catch (error) {
        console.error("获取订单数据失败:", error);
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
    ruleForm.totalAmount = 0;
}

const handleEdit = (row: Order) => {
    isEdit.value = true;
    editId.value = row.id;
    dialogVisible.value = true;
    if (ruleFormRef.value) ruleFormRef.value.resetFields();
    
    // Assign values
    ruleForm.orderCode = row.orderCode;
    ruleForm.customerId = row.customerId;
    ruleForm.phone = row.phone;
    ruleForm.address = row.address;
    ruleForm.orderDate = row.orderDate;
    ruleForm.totalAmount = parseFloat(row.totalAmount);
    ruleForm.status = row.status;
}

const submitForm = async (formEl: FormInstance | undefined) => {
    if (!formEl) return;
    try {
        await formEl.validate();
        submitting.value = true;

        const params = { ...ruleForm };
        
        let response;
        if (isEdit.value) {
            response = await updateOrder({ ...params, id: editId.value });
        } else {
            response = await addOrder(params);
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
const currentOrder = ref<Order>({
    id: '',
    orderCode: '',
    customerId: '',
    phone: '',
    address: '',
    orderDate: '',
    totalAmount: '',
    status: '',
    customerName: ''
});

const handleView = async (row: Order) => {
    try {
        const { data } = await getOrderDetail(row.id);
        if (data.code === 0) {
            currentOrder.value = data.data;
            viewVisible.value = true;
        } else {
             ElMessage.error('获取详情失败');
        }
    } catch (e) {
        console.error(e);
        ElMessage.error('请求详情失败');
    }
}

const handleDelete = (row: Order) => {
    ElMessageBox.confirm(
        `确认删除订单 "${row.orderCode}" 吗？`,
        '删除确认',
        { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' }
    ).then(async () => {
        try {
            const { data } = await delOrder(row.id);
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
.orders-container {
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