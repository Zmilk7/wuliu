<template>
    <div class="customer-container">
        <div class="header-section">
            <h1 class="page-title">顾客列表</h1>
            <div class="action-bar">
                <el-button type="primary" :icon="Plus" @click="openAddDialog">新增客户</el-button>
                <div class="search-box">
                    <el-input 
                        v-model="queryParams.customerName" 
                        placeholder="搜索公司名称..." 
                        @keyup.enter="getInfo()"
                        :prefix-icon="Search" 
                        clearable
                        @clear="getInfo()"
                    >
                        <template #append>
                            <el-button :icon="Search" @click="getInfo()" />
                        </template>
                    </el-input>
                </div>
            </div>
        </div>

        <!-- 新增客户对话框 -->
        <el-dialog
            v-model="dialogVisible"
            :title="isEdit ? '编辑客户' : '新增客户'"
            width="500px"
            center
            destroy-on-close
            class="custom-dialog"
        >
            <el-form 
                ref="ruleFormRef" 
                :model="ruleForm" 
                :rules="rules"
                label-width="80px"
                class="dialog-form"
            >
                <el-form-item label="公司名称" prop="customerName">
                    <el-input v-model="ruleForm.customerName" placeholder="请输入公司名称" />
                </el-form-item>
                <el-form-item label="联系人" prop="contactPerson">
                    <el-input v-model="ruleForm.contactPerson" placeholder="请输入联系人姓名" />
                </el-form-item>
                <el-form-item label="联系电话" prop="phone">
                    <el-input v-model="ruleForm.phone" placeholder="请输入联系电话" />
                </el-form-item>
                <el-form-item label="邮箱" prop="email">
                    <el-input v-model="ruleForm.email" placeholder="请输入邮箱地址" />
                </el-form-item>
                <el-form-item label="地址" prop="address">
                    <el-input v-model="ruleForm.address" placeholder="请输入详细地址" type="textarea" :rows="2" />
                </el-form-item>
            </el-form>
            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="submitForm(ruleFormRef)" :loading="submitting">{{ isEdit ? '确定修改' : '确定新增' }}</el-button>
                </div>
            </template>
        </el-dialog>

        <!-- 详情对话框 -->
        <el-dialog
            v-model="detailVisible"
            title="客户详情"
            width="500px"
            center
            class="custom-dialog"
        >
             <div class="customer-detail">
                <el-descriptions :column="1" border>
                    <el-descriptions-item label="公司名称">{{ currentCustomer.customerName }}</el-descriptions-item>
                    <el-descriptions-item label="联系人">{{ currentCustomer.contactPerson }}</el-descriptions-item>
                    <el-descriptions-item label="联系电话">{{ currentCustomer.phone }}</el-descriptions-item>
                    <el-descriptions-item label="邮箱">{{ currentCustomer.email }}</el-descriptions-item>
                    <el-descriptions-item label="地址">{{ currentCustomer.address }}</el-descriptions-item>
                </el-descriptions>
            </div>
             <template #footer>
                <div class="dialog-footer">
                    <el-button @click="detailVisible = false">关闭</el-button>
                    <el-button type="primary" @click="handleEdit(currentCustomer); detailVisible = false">去编辑</el-button>
                </div>
            </template>
        </el-dialog>

        <!-- 客户列表 -->
        <div class="table-container">
            <el-table 
                :data="tableData" 
                style="width: 100%" 
                v-loading="loading"
                border
                stripe
            >
                <el-table-column prop="customerName" label="公司名称" min-width="150" show-overflow-tooltip />
                <el-table-column prop="contactPerson" label="联系人" width="120" />
                <el-table-column prop="phone" label="联系电话" width="140" />
                <el-table-column prop="email" label="邮箱" min-width="180" show-overflow-tooltip />
                <el-table-column prop="address" label="地址" min-width="200" show-overflow-tooltip />
                <el-table-column fixed="right" label="操作" width="180" align="center">
                    <template #default="scope">
                        <el-button link type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
                        <el-button link type="primary" size="small" @click="handleView(scope.row)">查看</el-button>
                        <el-button link type="danger" size="small" @click="open(scope.row)">删除</el-button>
                    </template>
                </el-table-column>
            </el-table>
             <div class="demo-pagination-block">
                <el-pagination
                    v-model:current-page="currentPage"
                    v-model:page-size="pageSize"
                    :page-sizes="[10, 20, 50, 100]"
                    :size="size"
                    layout="total, sizes, prev, pager, next, jumper"
                    :total="total"
                    @size-change="handleSizeChange"
                    @current-change="handleCurrentChange"
                />
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive,ref,watch } from 'vue';
import { getCustomers, delCustomer, customerDetail, addCustomer, updateCustomer } from '../api/customer';
import type { Customer } from '../api/customer';
import type { ComponentSize, FormInstance, FormRules } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const dialogVisible = ref(false)
const detailVisible = ref(false);
const submitting = ref(false); // 提交状态 loading
const isEdit = ref(false); // 是否编辑状态
const editId = ref<number | string>(''); // 编辑时的id
const currentPage = ref(1);
const pageSize = ref(10);
const queryParams = reactive({
        customerName: "", 
        pageNum: currentPage.value, 
        pageSize: pageSize.value, 
});

// 新增客户时重置编辑状态
const openAddDialog = () => {
    isEdit.value = false;
    editId.value = '';
    dialogVisible.value = true;
    if (ruleFormRef.value) ruleFormRef.value.resetFields();
    ruleForm.customerName = '';
    ruleForm.contactPerson = '';
    ruleForm.phone = '';
    ruleForm.email = '';
    ruleForm.address = '';
};

const tableData = ref<Customer[]>([])
const loading = ref(false); 
const size = ref<ComponentSize>('default');
const total = ref(0);

const handleSizeChange = (val: number) => {
  queryParams.pageSize = val;
  getInfo();
};

const handleCurrentChange = (val: number) => {
  queryParams.pageNum = val;
  getInfo();
};

const handleEdit = (row: Customer) => {
    isEdit.value = true;
    editId.value = row.id;
    dialogVisible.value = true;
    // 填充表单
    if (ruleFormRef.value) ruleFormRef.value.resetFields();
    ruleForm.customerName = row.customerName;
    ruleForm.contactPerson = row.contactPerson;
    ruleForm.phone = row.phone;
    ruleForm.email = row.email;
    ruleForm.address = row.address;
};

const open = (row: Customer) => {
  ElMessageBox.confirm(
    `确认删除客户 "${row.customerName}" 吗？`,
    '删除确认',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(() => delInfo(row.id))
    .catch(() => {
      // 取消删除
    })
}

const delInfo = async (id: number | string): Promise<void> => {
    try {
        const response = await delCustomer(id);
        const { data } = response;
        if(data.code === 0) {
            ElMessage.success('删除成功');
            getInfo(); // 刷新列表
        } else {
             ElMessage.error(data.msg || '删除失败');
        }
    } catch (error) {
        console.error('删除失败', error);
        ElMessage.error('删除请求失败');
    }
};


const getInfo = async () => {
    loading.value = true;
    try {
        const response = await getCustomers(
            queryParams.pageNum,
            queryParams.pageSize,
            queryParams.customerName
        ); 
        const { code, data, msg } = response.data;
        if (code === 0) { 
            tableData.value = data.records;
            total.value = data.total; 
        } else {
            ElMessage.error(msg || "获取列表失败");
            tableData.value = []; 
            total.value = 0;
        }
    } catch (error) {
        console.error("获取顾客数据失败：", error);
        // ElMessage.error("数据加载失败，请重试");
        tableData.value = [];
        total.value = 0;
    } finally {
        loading.value = false;
    }
};

onMounted(() => {
  getInfo();
});

watch(
  [() => queryParams.pageNum, () => queryParams.pageSize],
  () => {
    getInfo(); 
  }
);
// 注意：移除了对 customerName 的自动 watch，改为回车或点击按钮触发搜索，避免频繁请求

// 表单相关
interface RuleForm {
    customerName: string,
    contactPerson: string,
    phone: string,
    email: string,
    address: string,
}

const ruleFormRef = ref<FormInstance>()
const ruleForm = reactive<RuleForm>({
    customerName: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
})

const rules = reactive<FormRules<RuleForm>>({
    customerName: [{ required: true, message: '请输入公司名称', trigger: 'blur' }],
    contactPerson: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
    phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
    email: [
        { required: true, message: '请输入邮箱', trigger: 'blur' },
        { type: 'email', message: '请输入正确的邮箱地址', trigger: ['blur', 'change'] }
    ],
    address: [{ required: true, message: '请输入地址', trigger: 'blur' }],
})

const submitForm = async (formEl: FormInstance | undefined) => {
    if (!formEl) return
    try {
        await formEl.validate()
        submitting.value = true;
        // 构造请求参数
        const customerParams = {
            customerName: ruleForm.customerName,
            contactPerson: ruleForm.contactPerson,
            phone: ruleForm.phone,
            email: ruleForm.email,
            address: ruleForm.address,
        };
        let response;
        if (isEdit.value) {
            response = await updateCustomer({ ...customerParams, id: editId.value });
        } else {
            response = await addCustomer(customerParams);
        }
        const { data } = response;
        if (data.code === 0) {
            ElMessage.success(isEdit.value ? '修改成功' : '添加成功');
            dialogVisible.value = false;
            // 重置表单
            formEl.resetFields();
            getInfo(); // 刷新列表
        } else {
            ElMessage.error(data.msg || (isEdit.value ? '修改失败' : '添加失败'));
        }
    } catch (error) {
        if (error instanceof Error && error.message.includes('Validation failed')) {
             // 验证失败，无需提示，UI已有红字
        } else {
            console.error(isEdit.value ? '修改异常:' : '添加异常:', error);
            ElMessage.error('请求失败，请稍后重试');
        }
    } finally {
            submitting.value = false;
            isEdit.value = false;
            editId.value = '';
    }
};

const currentCustomer = ref<Customer>({
    id: '',
    customerName: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: ''
});

const handleView = async (row: Customer) => {
    // 使用传入的 row 数据先展示，提升体验，或者请求详情接口
    // 这里如果列表数据已经全了，可以直接展示 row
    // 为了稳妥，请求详情接口
    try {
        // loading.value = true; // 全局loading不太合适，可以用局部loading或者不做loading直接弹窗
        const response = await customerDetail(row.id);
        if (response.data.code === 0) {
            currentCustomer.value = response.data.data;
            detailVisible.value = true;
        } else {
            ElMessage.error('获取详情失败');
        }
    } catch (error) {
        console.error('获取客户详情失败:', error);
        ElMessage.error('获取客户详情失败');
    }
};

</script>

<style scoped>
.customer-container {
    padding: 20px;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 12px 0 rgba(0,0,0,0.05);
    height: calc(100vh - 100px); /* 视情况调整 */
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

.table-container {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
}

/* 覆盖表格容器内的样式，使其适应flex布局 */
:deep(.el-table) {
    flex: 1;
}

.demo-pagination-block {
    position: relative;
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
    padding-top: 10px;
    border-top: 1px solid #EBEEF5;
}

.custom-dialog {
    border-radius: 8px;
}

.dialog-form {
    padding: 10px 20px;
}

.dialog-footer {
    padding-top: 10px;
}
</style>