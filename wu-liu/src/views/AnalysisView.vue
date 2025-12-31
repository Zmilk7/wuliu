<template>
  <div class="analysis-container">
    <h2 class="title">数据分析</h2>
    <el-row :gutter="24">
      <el-col :span="12">
        <div class="chart-card">
          <h3>客户地域分布</h3>
          <div ref="customerChart" class="chart"></div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="chart-card">
          <h3>商品类型分布</h3>
          <div ref="typeChart" class="chart"></div>
        </div>
      </el-col>
    </el-row>
    <el-row :gutter="24" style="margin-top: 24px;">
      <el-col :span="12">
        <div class="chart-card">
          <h3>商品库存TOP5</h3>
          <div ref="goodsChart" class="chart"></div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="chart-card">
          <h3>订单月度统计</h3>
          <div ref="ordersChart" class="chart"></div>
        </div>
      </el-col>
    </el-row>
    <el-row :gutter="24" style="margin-top: 24px;">
      <el-col :span="24">
        <div class="chart-card">
          <h3>车辆状态分布</h3>
          <div ref="vehicleChart" class="chart"></div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import * as echarts from 'echarts';
import { ElMessage } from 'element-plus';

// 图表DOM引用
type ChartRef = HTMLElement | null;
const customerChart = ref<ChartRef>(null);
const typeChart = ref<ChartRef>(null);
const goodsChart = ref<ChartRef>(null);
const ordersChart = ref<ChartRef>(null);
const vehicleChart = ref<ChartRef>(null);


// 引入API
import { getCustomers } from '@/api/customer';
import { getProductTypeTree } from '@/api/goodstype';
import { getGoods } from '@/api/goods';
import { getOrderList } from '@/api/orders';
import { getVehicle } from '@/api/vehicle';

// 数据状态
const customerData = ref<{ months: string[], counts: number[] }>({ months: [], counts: [] });
const typeData = ref<{ value: number, name: string }[]>([]);
const goodsData = ref<{ names: string[], stocks: number[] }>({ names: [], stocks: [] });
const ordersData = ref<{ months: string[], counts: number[] }>({ months: [], counts: [] });
const vehicleStatusData = ref<{ status: string, count: number }[]>([]);

// 数据获取
async function fetchCustomerData() {
  // 假设后端返回有注册时间字段，统计每月客户数
  const res = await getCustomers(1, 5000);
  const list = res.data.data.records || [];
  const months = Array.from({ length: 12 }, (_, i) => `${i + 1}月`);
  const counts = Array(12).fill(0);
  list.forEach((item: any) => {
    const date = item.createTime || item.registerTime || '';
    const m = date ? new Date(date).getMonth() : -1;
    if (m >= 0 && m < 12) counts[m]++;
  });
  customerData.value = { months, counts };
}

async function fetchTypeData() {
  const res = await getProductTypeTree();
  const flat: any[] = [];
  function flatTypes(arr: any[]) {
    arr.forEach(t => {
      flat.push(t);
      if (t.children) flatTypes(t.children);
    });
  }
  flatTypes(res.data.data || []);
  const result = flat.reduce((acc, cur) => {
    acc[cur.typeName] = (acc[cur.typeName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  typeData.value = Object.entries(result).map(([name, value]) => ({ name, value }));
}

async function fetchGoodsData() {
  const res = await getGoods(1, 100);
  const list = res.data.data.records || [];
  // 取库存最多的前5
  const sorted = [...list].sort((a, b) => (b.stock || 0) - (a.stock || 0)).slice(0, 5);
  goodsData.value = {
    names: sorted.map((g: any) => g.productName),
    stocks: sorted.map((g: any) => g.stock || 0)
  };
}

async function fetchOrdersData() {
  const res = await getOrderList({ pageNo: 1, pageSize: 5000 });
  const list = res.data.data.records || [];
  const months = Array.from({ length: 12 }, (_, i) => `${i + 1}月`);
  const counts = Array(12).fill(0);
  list.forEach((item: any) => {
    const date = item.orderDate || item.createTime || '';
    const m = date ? new Date(date).getMonth() : -1;
    if (m >= 0 && m < 12) counts[m]++;
  });
  ordersData.value = { months, counts };
}

async function fetchVehicleData() {
  const res = await getVehicle(1, 100);
  const list = res.data.data.records || [];
  // 统计三种status数量
  const statusMap: Record<string, number> = {};
  list.forEach((v: any) => {
    const s = v.status || '未知';
    statusMap[s] = (statusMap[s] || 0) + 1;
  });
  vehicleStatusData.value = Object.entries(statusMap)
    .filter(([status]) => status !== '2')
    .map(([status, count]) => ({ status, count }));
}

onMounted(async () => {
  await Promise.all([
    fetchCustomerData(),
    fetchTypeData(),
    fetchGoodsData(),
    fetchOrdersData(),
    fetchVehicleData()
  ]);

  // 客户增长趋势
  if (customerChart.value) {
    const chart = echarts.init(customerChart.value);
    chart.setOption({
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: customerData.value.months },
      yAxis: { type: 'value' },
      series: [{ name: '客户数', type: 'line', data: customerData.value.counts, smooth: true }]
    });
  }
  // 商品类型分布
  if (typeChart.value) {
    const chart = echarts.init(typeChart.value);
    chart.setOption({
      tooltip: { trigger: 'item' },
      legend: { top: '5%', left: 'center' },
      series: [{ name: '类型分布', type: 'pie', radius: '60%', data: typeData.value }]
    });
  }
  // 商品库存TOP5
  if (goodsChart.value) {
    const chart = echarts.init(goodsChart.value);
    chart.setOption({
      tooltip: {},
      xAxis: { type: 'category', data: goodsData.value.names },
      yAxis: { type: 'value' },
      series: [{ name: '库存', type: 'bar', data: goodsData.value.stocks }]
    });
  }
  // 订单月度统计
  if (ordersChart.value) {
    const chart = echarts.init(ordersChart.value);
    chart.setOption({
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: ordersData.value.months },
      yAxis: { type: 'value' },
      series: [{ name: '订单数', type: 'bar', data: ordersData.value.counts }]
    });
  }
  // 车辆状态分布
  if (vehicleChart.value) {
    const chart = echarts.init(vehicleChart.value);
    chart.setOption({
      tooltip: { trigger: 'item' },
      legend: { top: '5%', left: 'center' },
      series: [{
        name: '车辆状态',
        type: 'pie',
        radius: '60%',
        data: vehicleStatusData.value.map(v => ({ name: v.status, value: v.count }))
      }]
    });
  }
});
</script>

<style scoped>
.title {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 24px;
  color: #2c3e50;
}
.chart-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px 0 rgba(0,0,0,0.04);
  padding: 16px 16px 8px 16px;
  margin-bottom: 8px;
}
.chart {
  width: 100%;
  height: 320px;
}
</style>
