import instance from "@/axios";

export interface ProductType {
    id: string;
    typeCode: string;
    typeName: string;
    description: string;
    pid: string;
    children?: ProductType[];
}

// 获取商品类型列表(树形)
export function getProductTypeTree(typeName?: string) {
    return instance.get("/productType/list/tree", {
        params: { typeName }
    });
}

// 新增商品类型
export function addProductType(data: Omit<ProductType, 'id' | 'children'>) {
    return instance.post("/productType/add", data);
}

// 删除商品类型
export function delProductType(id: string) {
    return instance.get(`/productType/remove/${id}`);
}

// 获取详情
export function getProductTypeDetail(id: string) {
    return instance.get("/productType/detail", {
        params: { id }
    });
}

// 修改商品类型
export function updateProductType(data: Partial<ProductType>) {
    return instance.post("/productType/update", data);
}