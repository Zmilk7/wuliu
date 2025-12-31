import instance from "@/axios";

export interface Order {
  id: string;
  orderCode: string;
  customerId: string;
  phone: string;
  address: string;
  orderDate: string;
  totalAmount: string;
  status: string;
  customerName: string;
}

// 获取订单列表
export function getOrderList(params: { customerName?: string , phone?: string, pageNo: number, pageSize: number}) {
  return instance.get("/sales/order/list", {
    params
  });
}

// 获取详情
export function getOrderDetail(id: string) {
  return instance.get("/sales/order/detail", {
    params: { id }
  });
}

// 新增订单
export function addOrder(data: Omit<Order, 'id'>) {
  return instance.post("/sales/order/add", data);
}

// 修改订单
export function updateOrder(data: Partial<Order>) {
  return instance.post("/sales/order/update", data);
}

// 删除订单 
export function delOrder(id: string) {
  return instance.post(`/sales/order/delete?id=${id}`);
}