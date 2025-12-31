import instance from "@/axios";

interface CustomerParams {
    pageNum: number;
    pageSize: number;
    customerName?: string;
    // 可以添加更多查询参数
}

export interface Customer {
    id: number | string;
    customerName: string;
    contactPerson: string;
    phone: string;
    email: string;
    address: string;
}

// 获取顾客列表的数据
export function getCustomers(pageNum: number, pageSize: number, customerName = "") {
    return instance.get("/customer/list", {
        params: { pageNum, pageSize, customerName } // 参数通过params传递
    });
}

//删除顾客数据
export function delCustomer(id: number | string) {
    return instance.post(`/customer/delete?id=${id}`)
}

// 新增顾客数据
// 新增顾客数据
export function addCustomer(data: Omit<Customer, 'id'>) {
    return instance.post("/customer/add", data);
}

// 封装获取详情的api
export function customerDetail(id: number | string) {
    return instance.get(`/customer/detail`, {
        params: { id }
    });
}

// 更新顾客数据
export function updateCustomer(data: Customer) {
    return instance.post("/customer/update", data);
}