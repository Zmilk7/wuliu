import instance from "@/axios";
export interface Goods {
    id: string;
    productCode: string;
    productName: string;
    typeId: string;
    price: number;
    description: string;
    unit: string;
}

// 获取商品列表的数据
export function getGoods(pageNum: number, pageSize: number, productName = "") {
    return instance.get("/product/list", {
        params: { pageNum, pageSize, productName }
    });
}

// 获取详情
export function getGoodsDetail(id: string) {
    return instance.get("/product/detail", {
        params: { id }
    });
}

// 新增商品
export function addGoods(data: Omit<Goods, 'id'>) {
    return instance.post("/product/add", data);
}

// 修改商品
export function updateGoods(data: Partial<Goods>) {
    return instance.post("/product/update", data);
}

// 删除商品
export function delGoods(id: string) {
    return instance.post(`/product/delete?id=${id}`);
}