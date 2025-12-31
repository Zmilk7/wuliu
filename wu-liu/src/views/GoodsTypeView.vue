<template>
    <div class="goodstype-container">
        <div class="header-section">
            <h1 class="page-title">商品类型管理</h1>
            <div class="action-bar">
                <el-button type="primary" :icon="Plus" @click="openAddDialog">新增类型</el-button>
                <div class="search-box">
                    <el-input 
                        v-model="queryParams.typeName" 
                        placeholder="搜索类型名称..." 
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

        <!-- 新增对话框 -->
        <el-dialog
            v-model="dialogVisible"
            :title="isEdit ? '修改商品类型' : '新增商品类型'"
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
                <el-form-item label="类型编码" prop="typeCode">
                    <el-input v-model="ruleForm.typeCode" placeholder="请输入类型编码" />
                </el-form-item>
                <el-form-item label="类型名称" prop="typeName">
                    <el-input v-model="ruleForm.typeName" placeholder="请输入类型名称" />
                </el-form-item>
                <el-form-item label="描述" prop="description">
                    <el-input v-model="ruleForm.description" placeholder="请输入描述" type="textarea" :rows="2" />
                </el-form-item>
                <el-form-item label="父级ID" prop="pid">
                    <el-input v-model="ruleForm.pid" placeholder="请输入父级ID (顶级为0)" />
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
            title="类型详情"
            width="500px"
            center
            class="custom-dialog"
        >
             <div class="detail-content">
                <el-descriptions :column="1" border>
                    <el-descriptions-item label="类型编码">{{ currentType.typeCode }}</el-descriptions-item>
                    <el-descriptions-item label="类型名称">{{ currentType.typeName }}</el-descriptions-item>
                    <el-descriptions-item label="描述">{{ currentType.description }}</el-descriptions-item>
                    <el-descriptions-item label="父级ID">{{ currentType.pid }}</el-descriptions-item>
                </el-descriptions>
            </div>
             <template #footer>
                <div class="dialog-footer">
                    <el-button @click="detailVisible = false">关闭</el-button>
                </div>
            </template>
        </el-dialog>

        <!-- 树形表格 -->
        <div class="table-container">
            <el-table 
                :data="tableData" 
                style="width: 100%" 
                v-loading="loading"
                border
                row-key="id"
                default-expand-all
                :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
            >
                <el-table-column prop="typeName" label="类型名称" min-width="180" />
                <el-table-column prop="typeCode" label="类型编码" width="150" />
                <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
                <el-table-column fixed="right" label="操作" width="180" align="center">
                    <template #default="scope">
                        <el-button link type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
                        <el-button link type="primary" size="small" @click="handleView(scope.row)">查看</el-button>
                        <el-button link type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
                    </template>
                </el-table-column>
            </el-table>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue';
import { getProductTypeTree, addProductType, delProductType, getProductTypeDetail, updateProductType } from '../api/goodstype';
import type { ProductType } from '../api/goodstype';
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus } from '@element-plus/icons-vue'

const dialogVisible = ref(false)
const detailVisible = ref(false);
const submitting = ref(false);
const loading = ref(false);
const isEdit = ref(false);
const editId = ref('');
const tableData = ref<ProductType[]>([]);

const queryParams = reactive({
    typeName: "",
});

// 获取列表
const getInfo = async () => {
    loading.value = true;
    try {
        const response = await getProductTypeTree(queryParams.typeName);
        const { code, data, msg } = response.data;
        if (code === 0) {
            tableData.value = data; // 假设data直接就是数组
        } else {
            ElMessage.error(msg || "获取列表失败");
            tableData.value = [];
        }
    } catch (error) {
        console.error("获取数据失败:", error);
        tableData.value = [];
    } finally {
        loading.value = false;
    }
};

onMounted(() => {
    getInfo();
});

// 表单部分
interface RuleForm {
    typeCode: string;
    typeName: string;
    description: string;
    pid: string;
}

const ruleFormRef = ref<FormInstance>()
const ruleForm = reactive<RuleForm>({
    typeCode: '',
    typeName: '',
    description: '',
    pid: '0', // 默认顶级
})

const rules = reactive<FormRules<RuleForm>>({
    typeCode: [{ required: true, message: '请输入类型编码', trigger: 'blur' }],
    typeName: [{ required: true, message: '请输入类型名称', trigger: 'blur' }],
    pid: [{ required: true, message: '请输入父级ID', trigger: 'blur' }],
})

const openAddDialog = () => {
    isEdit.value = false;
    editId.value = '';
    dialogVisible.value = true;
    // 重置表单但保留默认值
    if(ruleFormRef.value) ruleFormRef.value.resetFields();
    ruleForm.pid = '0'; 
    ruleForm.typeCode = '';
    ruleForm.typeName = '';
    ruleForm.description = '';
}

const handleEdit = (row: ProductType) => {
    isEdit.value = true;
    editId.value = row.id;
    dialogVisible.value = true;
    
    // 填充表单
    // 稍微延迟一下确保DOM更新或者简单直接赋值
    if(ruleFormRef.value) ruleFormRef.value.resetFields();
    
    ruleForm.typeCode = row.typeCode;
    ruleForm.typeName = row.typeName;
    ruleForm.description = row.description;
    ruleForm.pid = row.pid;
}

const submitForm = async (formEl: FormInstance | undefined) => {
    if (!formEl) return;
    try {
        await formEl.validate();
        submitting.value = true;
        
        const params = {
            typeCode: ruleForm.typeCode,
            typeName: ruleForm.typeName,
            description: ruleForm.description,
            pid: ruleForm.pid
        };
        
        let response;
        if (isEdit.value) {
            response = await updateProductType({ ...params, id: editId.value });
        } else {
            response = await addProductType(params);
        }

        const { data } = response;
        if (data.code === 0) {
            ElMessage.success(isEdit.value ? '修改成功' : '添加成功');
            dialogVisible.value = false;
            getInfo();
        } else {
             ElMessage.error(data.msg || (isEdit.value ? '修改失败' : '添加失败'));
        }
    } catch (error) {
        console.error(error);
         if (!(error instanceof Error) || !error.message.includes('Validation')) {
             ElMessage.error('添加请求失败');
         }
    } finally {
        submitting.value = false;
    }
}

// 详情
const currentType = ref<ProductType>({
    id: '',
    typeCode: '',
    typeName: '',
    description: '',
    pid: '',
});

const handleView = async (row: ProductType) => {
    try {
        const { data } = await getProductTypeDetail(row.id);
        if (data.code === 0) {
            currentType.value = data.data;
            detailVisible.value = true;
        } else {
             ElMessage.error('获取详情失败');
        }
    } catch (e) {
        console.error(e);
        ElMessage.error('请求详情失败');
    }
}

// 删除
const handleDelete = (row: ProductType) => {
    ElMessageBox.confirm(
        `确认删除类型 "${row.typeName}" 吗？`,
        '删除确认',
        { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' }
    ).then(async () => {
        try {
            const { data } = await delProductType(row.id);
            if (data.code === 0) {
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

</script>

<style scoped>
.goodstype-container {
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

.table-container {
    flex: 1;
    overflow: auto;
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