import axios from "axios"
import { useCookies } from '@vueuse/integrations/useCookies'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
const router = useRouter()
const cookies = useCookies(['locale'])

const instance = axios.create({
  baseURL: "/api",
  timeout: 5000,
})
export default instance;


// 添加请求拦截器
instance.interceptors.request.use(config => {
  // 在发送请求之前做些什么
  // 往header头自动添加token
  const token = cookies.get("admin-token")
  if (token) {
    config.headers["token"] = token
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => {
  // 对请求错误做些什么
  return Promise.reject(error);
});

// 响应拦截器：处理 Token 过期
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token 无效/过期时，提示重新登录
      ElMessageBox.confirm(
        '登录已过期，请重新登录',
        '认证失败',
        { confirmButtonText: '重新登录', cancelButtonText: '取消', type: 'warning' }
      ).then(() => {
        // 清除无效 Token，跳转到登录页
        localStorage.removeItem('token');
        router.push('/login');
      });
    }
    return Promise.reject(error);
  }
);