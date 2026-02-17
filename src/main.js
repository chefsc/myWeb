import { createApp } from "vue";
import { createPinia } from "pinia";
import persist from "pinia-plugin-persistedstate";
import './assets/styles/main.scss' // 正确：styles 是文件夹，main.scss 是文件
import router from "./router";
import App from "./App.vue";
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'animate.css'//animate__animated 和 animate__fadeInLeft 是 Animate.css 库的类名
const app = createApp(App);
// 1. 先创建 Pinia 实例并赋值给变量
const pinia = createPinia();
// 2. 给 Pinia 挂载持久化插件
pinia.use(persist);
app.use(pinia)
app.use(router);//挂载路由实例
app.use(ElementPlus);
app.mount("#app");
