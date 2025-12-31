// 用户登录
import instance from "@/axios";
export function login(username:string,password:string){
    return instance.post("/login",{
        username:username,
        password:password,
    })
}

export function register(username:string,password:string){
    return instance.post("/register",{
        username:username,
        password:password,
    })
}

// export function login(username: string, password: string) {
//   return instance.post("/user/login", { username, password }); // 按后端登录参数调整
// }