import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: LoginView,
    },
    { 
      path: '/main',
      name: 'main',
      component: () => import('@/views/MainView.vue'),
      children:[
        {
          path: 'customer',
          name: 'customer',
          component: () => import('@/views/CustomerView.vue'),
          meta:{
            title:'顾客管理'
          }
        },
        {
          path: 'goodstype',
          name: 'goodstype',
          component: () => import('@/views/GoodsTypeView.vue'),
          meta:{
            title:'商品类型'
          }
        },
        {
          path: 'goods',
          name: 'goods',
          component: () => import('@/views/GoodsView.vue'),
          meta:{
            title:'商品列表'
          }
        },
        {
          path: 'vehicle',
          name: 'vehicle',
          component: () => import('@/views/VehicleView.vue'),
          meta:{
            title:'车辆管理'
          }
        },
        {
          path: 'orders',
          name: 'orders',
          component: () => import('@/views/OrdersView.vue'),
          meta:{
            title:'订单管理'
          }
        },
        {
          path: 'analysis',
          name: 'analysis',
          component: () => import('@/views/AnalysisView.vue'),
          meta:{
            title:'数据分析'
          }
        }
      ]
    },  
  ],
})

export default router
