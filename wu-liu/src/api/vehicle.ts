import instance from "@/axios";
export interface Vehicle {
    id: string;
    vehicleNumber: string;
    driverName: string;
    driverPhone: string;
    capacity: number;
    status: string;
}

// 获取车辆列表的数据
export function getVehicle(pageNum: number, pageSize: number, vehicleNumber = "") {
    return instance.get("/vehicle/list", {
        params: { pageNum, pageSize, vehicleNumber }
    });
}

// 获取详情
export function getVehicleDetail(id: string) {
    return instance.get("/vehicle/detail", {
        params: { id }
    });
}

// 新增车辆
export function addVehicle(data: Omit<Vehicle, 'id'>) {
    return instance.post("/vehicle/add", data);
}

// 修改车辆
export function updateVehicle(data: Partial<Vehicle>) {
    return instance.post("/vehicle/update", data);
}

// 删除车辆
export function delVehicle(id: string) {
    return instance.post(`/vehicle/delete?id=${id}`);
}