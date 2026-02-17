const routes = [
  {
    path: "/",
    name: "home",
    component: () => import("@/views/HomePage.vue"),//懒加载是不是

  },
  {
    path: "/chat",
    name: "chat",
    component: () => import("@/views/ChatView.vue"),
  },
  {
    path:"/:pathMatch(.*)*",
    name:"notFound",
    component:()=>import("@/views/NotFound.vue")

  }
]; // 路由
//dasdsa
export default routes;
