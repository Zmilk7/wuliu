<template>
    <div class="vehicle-container">
        <div class="header-section">
            <h1 class="page-title">车辆管理</h1>
            <div class="action-bar">
                <el-button type="primary" :icon="Plus" @click="openAddDialog">新增车辆</el-button>
                <div class="search-box">
                    <el-input 
                        v-model="searchName" 
                        placeholder="搜索车牌号码..." 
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
            <el-table-column prop="vehicleNumber" label="车牌号码" min-width="150" />
            <el-table-column prop="driverName" label="司机名称" min-width="150" />
            <el-table-column prop="driverPhone" label="司机电话" min-width="150" />
            <el-table-column prop="capacity" label="载重能力(吨)" min-width="120" />
            <el-table-column prop="status" label="状态" min-width="120">
                <template #default="scope">
                    <el-tag :type="getStatusType(scope.row.status)">{{ getStatusText(scope.row.status) }}</el-tag>
                </template>
            </el-table-column>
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
            :title="isEdit ? '修改车辆' : '新增车辆'"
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
                <el-form-item label="车牌号码" prop="vehicleNumber">
                    <el-input v-model="ruleForm.vehicleNumber" placeholder="请输入车牌号码" />
                </el-form-item>
                <el-form-item label="司机名称" prop="driverName">
                    <el-input v-model="ruleForm.driverName" placeholder="请输入司机名称" />
                </el-form-item>
                <el-form-item label="司机电话" prop="driverPhone">
                    <el-input v-model="ruleForm.driverPhone" placeholder="请输入司机电话" />
                </el-form-item>
                <el-form-item label="载重(吨)" prop="capacity">
                    <el-input-number v-model="ruleForm.capacity" :precision="2" :step="0.5" :min="0" style="width: 100%" />
                </el-form-item>
                <el-form-item label="状态" prop="status">
                    <el-select v-model="ruleForm.status" placeholder="请选择状态" style="width: 100%">
                         <!-- 假设状态 1=可用 2=维修中 3=停用, 参考image note -->
                         <el-option label="可用" value="1" />
                         <el-option label="维修中" value="2" />
                         <el-option label="停用" value="3" />
                    </el-select>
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

        <!-- 详情对话框 -->
        <el-dialog
            v-model="detailVisible"
            title="车辆详情"
            width="500px"
            center
            class="custom-dialog"
        >
             <div class="detail-content">
                <el-descriptions :column="1" border>
                    <el-descriptions-item label="车牌号码">{{ currentVehicle.vehicleNumber }}</el-descriptions-item>
                    <el-descriptions-item label="司机名称">{{ currentVehicle.driverName }}</el-descriptions-item>
                    <el-descriptions-item label="司机电话">{{ currentVehicle.driverPhone }}</el-descriptions-item>
                    <el-descriptions-item label="载重(吨)">{{ currentVehicle.capacity }}</el-descriptions-item>
                    <el-descriptions-item label="状态">{{ getStatusText(currentVehicle.status) }}</el-descriptions-item>
                </el-descriptions>
            </div>
             <template #footer>
                <div class="dialog-footer">
                    <el-button @click="detailVisible = false">关闭</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue';
import { getVehicle, getVehicleDetail, addVehicle, updateVehicle, delVehicle } from '@/api/vehicle';
import type { Vehicle } from '@/api/vehicle';
import { Search, Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { ElButton, FormInstance, FormRules } from 'element-plus';

const tableData = ref<Vehicle[]>([]);
const loading = ref(false); 
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const searchName = ref("");

const dialogVisible = ref(false);
const submitting = ref(false);
const isEdit = ref(false);
const editId = ref("");
const detailVisible = ref(false);

interface RuleForm {
    vehicleNumber: string;
    driverName: string;
    driverPhone: string;
    capacity: number;
    status: string;
}

const ruleFormRef = ref<FormInstance>();
const ruleForm = reactive<RuleForm>({
    vehicleNumber: '',
    driverName: '',
    driverPhone: '',
    capacity: 0,
    status: '1'
});

const rules = reactive<FormRules<RuleForm>>({
    vehicleNumber: [{ required: true, message: '请输入车牌号码', trigger: 'blur' }],
    driverName: [{ required: true, message: '请输入司机名称', trigger: 'blur' }],
    driverPhone: [{ required: true, message: '请输入司机电话', trigger: 'blur' }],
    status: [{ required: true, message: '请选择状态', trigger: 'change' }],
});

const getInfo = async () => {
    loading.value = true;
    try {
        const response = await getVehicle(currentPage.value, pageSize.value, searchName.value);
        const res = response.data;
        if (res.code === 0 || res.code === 200) { 
             const pageData = res.data; 
             tableData.value = pageData.records || [];
             total.value = pageData.total || 0;
        } else {
             ElMessage.error(res.msg || "获取列表失败");
        }
    } catch (error) {
        console.error("获取车辆数据失败:", error);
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
    ruleForm.capacity = 0;
    ruleForm.status = '1';
}

const handleEdit = (row: Vehicle) => {
    isEdit.value = true;
    editId.value = row.id;
    dialogVisible.value = true;
    if (ruleFormRef.value) ruleFormRef.value.resetFields();
    
    // Assign values
    ruleForm.vehicleNumber = row.vehicleNumber;
    ruleForm.driverName = row.driverName;
    ruleForm.driverPhone = row.driverPhone;
    ruleForm.capacity = row.capacity;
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
            response = await updateVehicle({ ...params, id: editId.value });
        } else {
            response = await addVehicle(params);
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
const currentVehicle = ref<Vehicle>({
    id: '',
    vehicleNumber: '',
    driverName: '',
    driverPhone: '',
    capacity: 0,
    status: '',
});

const handleView = async (row: Vehicle) => {
    try {
        const { data } = await getVehicleDetail(row.id);
        if (data.code === 0) {
            currentVehicle.value = data.data;
            detailVisible.value = true;
        } else {
             ElMessage.error('获取详情失败');
        }
    } catch (e) {
        console.error(e);
        ElMessage.error('请求详情失败');
    }
}

const handleDelete = (row: Vehicle) => {
    ElMessageBox.confirm(
        `确认删除车辆 "${row.vehicleNumber}" 吗？`,
        '删除确认',
        { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' }
    ).then(async () => {
        try {
            const { data } = await delVehicle(row.id);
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

// Helpers
const getStatusText = (status: string) => {
    const map: Record<string, string> = { '1': '可用', '2': '维修中', '3': '停用' };
    return map[status] || status;
}

const getStatusType = (status: string) => {
    const map: Record<string, string> = { '1': 'success', '2': 'warning', '3': 'info' };
    return map[status] || 'info';
}

onMounted(() => {
    getInfo();
});
</script>

<style scoped>
.vehicle-container {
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