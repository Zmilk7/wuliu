<template>
  <div class="login-container">
    <div class="login-box">
      <!-- 动态标题 -->
      <h2 class="login-title">{{ isLogin ? '登录' : '注册' }}</h2>
      
      <transition name="fade" mode="out-in">
        <!-- 登录表单 -->
        <el-form 
          v-if="isLogin"
          key="login"
          ref="loginFormRef" 
          :model="loginForm" 
          :rules="loginRules"
          class="login-form"
          @submit.prevent="handleLogin(loginFormRef)"
          @keyup.enter="handleLogin(loginFormRef)"
        >
          <el-form-item prop="name">
            <el-input 
              v-model="loginForm.name" 
              placeholder="用户名" 
              :prefix-icon="User"
              class="minimal-input"
            />
          </el-form-item>
          
          <el-form-item prop="password">
            <el-input 
              v-model="loginForm.password" 
              placeholder="密码" 
              type="password" 
              show-password 
              :prefix-icon="Lock"
              class="minimal-input"
            />
          </el-form-item>

          <div class="form-options">
            <el-checkbox v-model="loginForm.remember" label="记住密码" size="large" />
            <el-link :underline="false" class="forgot-link">忘记密码?</el-link>
          </div>

          <el-form-item>
            <el-button type="primary" class="submit-btn" :loading="loading" @click="handleLogin(loginFormRef)">
              登 录
            </el-button>
          </el-form-item>

          <div class="form-footer">
            <span>没有账号?</span>
            <el-link type="primary" :underline="false" style="margin-left: 5px; margin-bottom: 4px;" @click="toggleForm">立即注册</el-link>
          </div>
        </el-form>

        <!-- 注册表单 -->
        <el-form 
          v-else
          key="register"
          ref="registerFormRef" 
          :model="registerForm" 
          :rules="registerRules"
          class="login-form"
          @submit.prevent="handleRegister(registerFormRef)"
          @keyup.enter="handleRegister(registerFormRef)"
        >
          <el-form-item prop="name">
            <el-input v-model="registerForm.name" placeholder="设置用户名" :prefix-icon="User" />
          </el-form-item>
          <el-form-item prop="password">
            <el-input v-model="registerForm.password" placeholder="设置密码" type="password" show-password :prefix-icon="Lock" />
          </el-form-item>
          <el-form-item prop="confirmPassword">
            <el-input v-model="registerForm.confirmPassword" placeholder="确认密码" type="password" show-password :prefix-icon="Lock" />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" class="submit-btn" :loading="loading" @click="handleRegister(registerFormRef)">
              注 册
            </el-button>
          </el-form-item>

          <div class="form-footer">
            <span>已有账号?</span>
            <el-link type="primary" :underline="false" style="margin-left: 5px; margin-bottom: 4px;" @click="toggleForm">返回登录</el-link>
          </div>
        </el-form>
      </transition>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref, watch } from 'vue'
import { User, Lock } from '@element-plus/icons-vue'
import { login, register } from '../api/manager' // 假设 register 函数在 manager API 中
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useRouter } from 'vue-router'
import { useCookies } from '@vueuse/integrations/useCookies'

// --- 状态 ---
const isLogin = ref(true)
const loading = ref(false)
const router = useRouter()
const cookies = useCookies(['locale', 'admin-token']);

// --- 表单引用 ---
const loginFormRef = ref<FormInstance>()
const registerFormRef = ref<FormInstance>()

// --- 登录表单 ---
interface LoginForm {
  name: string
  password: string
  remember: boolean
}
const loginForm = reactive<LoginForm>({
  name: localStorage.getItem('rememberedName') || '',
  password: localStorage.getItem('rememberedPassword') || '',
  remember: !!localStorage.getItem('rememberedName')
})
const loginRules = reactive<FormRules<LoginForm>>({
  name: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
})

// --- 注册表单 ---
const registerForm = reactive({
  name: '',
  password: '',
  confirmPassword: ''
})
const validatePass = (rule: any, value: any, callback: any) => {
  if (value === '') {
    callback(new Error('请输入密码'))
  } else {
    if (registerForm.confirmPassword !== '') {
      if (!registerFormRef.value) return
      registerFormRef.value.validateField('confirmPassword')
    }
    callback()
  }
}
const validatePass2 = (rule: any, value: any, callback: any) => {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== registerForm.password) {
    callback(new Error("两次输入的密码不一致!"))
  } else {
    callback()
  }
}
const registerRules = reactive<FormRules<typeof registerForm>>({
  name: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ validator: validatePass, trigger: 'blur' }],
  confirmPassword: [{ validator: validatePass2, trigger: 'blur' }],
})

// --- 方法 ---
const toggleForm = () => {
  isLogin.value = !isLogin.value;
}

const handleLogin = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  try {
    await formEl.validate();
    loading.value = true;
    const { data } = await login(loginForm.name, loginForm.password);

    if (data.code === 0) {
      // 登录成功后处理“记住密码”
      if (loginForm.remember) {
        localStorage.setItem('rememberedName', loginForm.name)
        localStorage.setItem('rememberedPassword', loginForm.password)
      } else {
        localStorage.removeItem('rememberedName')
        localStorage.removeItem('rememberedPassword')
      }

      cookies.set('admin-token', data.data, { path: '/', secure: false });
      ElMessage.success('登录成功');
      router.push('/main/customer');
    } else {
      ElMessage.error(data.msg || '登录失败，请检查凭证');
    }
  } catch (error) {
    ElMessage.error('请求失败，请重试');
  } finally {
    loading.value = false;
  }
};

const handleRegister = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  try {
    await formEl.validate();
    loading.value = true;
    const { data } = await register(registerForm.name, registerForm.password); // 调用注册接口

    if (data.code === 0) {
      ElMessage.success('注册成功！已自动为您登录。');
      // 注册成功后可以仿照登录逻辑，或直接提示用户去登录
      cookies.set('admin-token', data.data, { path: '/', secure: false });
      router.push('/main/customer');
    } else {
      ElMessage.error(data.msg || '注册失败，请重试');
    }
  } catch (error) {
    ElMessage.error('请求失败，请重试');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
/* 全局重置与字体 */
* {
  box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

/* 容器：纯净的背景 */
.login-container {
  height: 100vh;
  width: 100vw;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f7fa; 
}

/* 登录卡片：极简核心 */
.login-box {
  width: 100%;
  max-width: 400px;
  padding: 40px;
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  overflow: hidden; /* 防止内容溢出 */
}

/* 标题 */
.login-title {
  margin-bottom: 30px;
  text-align: center;
  font-weight: 500;
  font-size: 24px;
  color: #333;
  letter-spacing: 1px;
}

/* 表单样式调整 */
.login-form .el-form-item {
  margin-bottom: 24px;
}

/* 输入框微调 */
:deep(.el-input__wrapper) {
  padding: 8px 15px;
  box-shadow: 0 0 0 1px #dcdfe6 inset;
  background-color: #fff;
}
:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #333 inset !important;
}

/* 辅助选项行 */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  font-size: 14px;
}
.forgot-link {
  font-size: 13px;
  color: #666;
}
.forgot-link:hover {
  color: #333;
}

/* 按钮 */
.submit-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  letter-spacing: 2px;
  border-radius: 6px;
  background-color: #2c3e50;
  border: none;
  font-weight: 400;
}
.submit-btn:hover {
  background-color: #1a252f;
}
.submit-btn:active {
  background-color: #000;
}

/* 底部区域 */
.form-footer {
  text-align: center;
  margin-top: 10px;
  font-size: 14px;
  color: #909399;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>