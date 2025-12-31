<template>
  <div class="main-container">
    <el-container class="layout-container">
      <!-- 顶部导航栏 -->
      <el-header class="app-header">
        <div class="header-left">
          <img src="@/assets/logo.png" alt="Logo" class="logo" />
          <h1 class="system-title">物流管理系统</h1>
        </div>
        <div class="header-right">
          <el-dropdown @command="handleCommand" trigger="click">
            <span class="user-block">
              <el-avatar :icon="User" :size="32" class="user-avatar" />
              <span class="username">管理员</span>
              <el-icon class="el-icon--right"><arrow-down /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu class="custom-dropdown">
                <el-dropdown-item command="change">修改密码</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-container class="main-body">
        <!-- 侧边栏 -->
        <el-aside width="240px" class="app-aside">
          <el-menu
            default-active="/main/customer"
            class="app-menu"
            :router="true" 
            text-color="#606266"
            active-text-color="#2c3e50"
          >

            <el-menu-item 
              v-for="(item, index) in menus" 
              :index="item.path" 
              :key="index"
            >
              <el-icon class="menu-icon"><component :is="item.icon" /></el-icon>
              <span class="menu-text">{{ item.name }}</span>
            </el-menu-item>
          </el-menu>
        </el-aside>

        <!-- 主要内容区域 -->
        <el-main class="app-main">
            <!-- 增加 transition 过渡效果 -->
            <router-view v-slot="{ Component }">
              <transition name="fade" mode="out-in">
                <component :is="Component" />
              </transition>
            </router-view>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script lang="ts" setup>
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import {
    User, Handbag, ShoppingBag,
    Postcard, Tickets, ArrowDown, PieChart
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus';

const router = useRouter()

// 菜单配置
const menus = reactive([
    { id: 1, name: '客户管理', icon: User, path: '/main/customer' },
    { id: 2, name: '商品类型', icon: ShoppingBag, path: '/main/goodstype' },
    { id: 3, name: '商品列表', icon: Handbag, path: '/main/goods' },
    { id: 4, name: '订单管理', icon: Tickets, path: '/main/orders' },
    { id: 5, name: '车辆管理', icon: Postcard, path: '/main/vehicle' },
    { id: 6, name: '数据分析', icon: PieChart, path: '/main/analysis' },
])

const handleselect = (path: string) => {
    // 实际上 el-menu 开启 router 模式或者 @select 都可以，这里显式 push 也可以
    router.push(path);
}

const handleCommand = (command: string | number | object) => {
    switch(command){
        case "logout":
            ElMessage.success('已退出登录');
            // 这里应该添加清除token的逻辑，例如 cookies.remove('admin-token')
            router.replace('/');
            break;
        case "change":
            ElMessage.info('修改密码功能开发中');
            break;
    }
}
</script>

<style scoped>
/* 全局容器 */
.main-container {
  height: 100vh;
  width: 100vw;
  background-color: #f5f7fa; /* 保持与 LoginView 一致的背景色 */
  display: flex;
  flex-direction: column;
}

.layout-container {
  height: 100%;
}

/* 顶部导航栏 */
.app-header {
  height: 60px;
  background-color: #ffffff;
  border-bottom: 1px solid #e4e7ed; /* 轻微分割线 */
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04); /* 极淡阴影提升层次感 */
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 40px;
  z-index: 100; /* 保证在最上层 */
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  height: 36px;
  width: auto;
}

.system-title {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0;
  letter-spacing: 0.5px;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-block {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 6px;
  transition: background-color 0.2s;
}

.user-block:hover {
  background-color: #f5f7fa;
}

.user-avatar {
  background-color: #2c3e50;
}

.username {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

/* 侧边栏 */
.app-aside {
  background-color: #ffffff;
  border-right: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  padding-top: 20px;
}

.app-menu {
  border-right: none; /* 移除 el-menu 默认右边框 */
  background-color: transparent;
}

.menu-icon {
  margin-right: 8px;
  font-size: 18px;
}

.menu-text {
  font-weight: 500;
}

/* 菜单项样式覆写 */
:deep(.el-menu-item) {
  height: 50px;
  line-height: 50px;
  margin: 4px 12px;
  border-radius: 8px; /* 圆角菜单项 */
  color: #606266;
  transition: all 0.3s;
}

:deep(.el-menu-item:hover) {
  background-color: #f5f7fa;
  color: #2c3e50;
}

:deep(.el-menu-item.is-active) {
  background-color: #ecf5ff; /* 激活态浅蓝背景 */
  color: #409eff; /* 激活态字体色，也可改为 #2c3e50 保持暗色系 */
  font-weight: 600;
}
/* 如果想要更接近 LoginView 的 Login Button 风格，可以用深色激活态：
:deep(.el-menu-item.is-active) {
  background-color: #2c3e50;
  color: #ffffff;
}
但是侧边栏通常保持亮色比较清爽，这里暂用 Element Plus 默认风格的改良版
*/

/* 这里的激活态我决定用深色系来呼应 Login 按钮 */
:deep(.el-menu-item.is-active) {
  background-color: #2c3e50;
  color: #ffffff;
}
:deep(.el-menu-item.is-active:hover) {
  background-color: #34495e;
}


/* 主要内容区域 */
.app-main {
  background-color: #f5f7fa;
  padding: 24px;
  overflow-y: auto;
}

/* 简单的过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>