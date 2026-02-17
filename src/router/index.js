import { createRouter,createWebHistory} from "vue-router";
import routes from "./basicRouterMap";
//创建路由实例
const router = createRouter({
  history: createWebHistory(), // 路由模式：hash 模式
  routes: routes,
});
export default router; //导出路由实例
//写完这些之后去main.js里写import router from './router'
//index打撒打算