import { createRouter, createWebHistory, type RouteLocationNormalized } from "vue-router";
import HomeView from "@/views/HomeView.vue";
import LoginView from "@/views/LoginView.vue";
import SignupView from "@/views/SignupView.vue";
import SearchView   from "@/views/SearchView.vue"
import LibraryView  from "@/views/LibraryView.vue"
import ShellLayout from "@/views/ShellLayout.vue";
import PlaylistView from "@/views/PlaylistView.vue";
import UserView from "@/views/UserView.vue";
import UsersView from "@/views/UsersView.vue"
import SettingView from "@/views/SettingView.vue"
import ResetPasswordView from "@/views/ResetPasswordView.vue";
const routes = [
  {
    path: "/",
    component: ShellLayout,
    children: [
      {path: "", name: "home", component: HomeView},
      {path: "search", name: "search", component: SearchView, meta: {requiresAuth : true}},
      {path: "library", name: "library", component: LibraryView, meta: {requiresAuth: true}},
      {path: "playlist/:id(\\d+)", name: "playlist", component: PlaylistView , props: (r: RouteLocationNormalized) => ({
        id: Number(r.params.id as string),
        // If you use a query param ?user_id=1:
        userId: (() => {
          const q = r.query.user_id
          return Array.isArray(q) ? Number(q[0]) : (q != null && q !== '' ? Number(q as string) : undefined)
        })()
      }), meta: {requiresAuth: true}},
          {
        path: '/playlist/:id(\\d+)/user/:userId(\\d+)',
        name: 'playlist-user',
        component: PlaylistView,
        props: (r: RouteLocationNormalized) => ({
          id: Number(r.params.id as string),
          userId: Number(r.params.userId as string)
        })
      },
      {path: "user/:id", name: "user" , component: UserView, props: true, meta: { requiresAuth: true}},
      {path: "users", name: "users", component: UsersView, props: true, meta: {requiresAuth: true}},
      {path: "settings", name: "settings", component: SettingView, props: true, meta: {requiresAuth: true}},

    ],
  },
  {path: "/reset", name: "resetPassword", component: ResetPasswordView, props: (route:any)=> ({token: route.query.token})},
  {path: "/login", name: 'login', component: LoginView, meta: {guestOnly: true}},
  {path: "/signup", name: "signup", component: SignupView, meta: {guestOnly : true}}
];
const router = createRouter({history: createWebHistory(), routes})

router.beforeEach((to, _from, next) => {
  const isAuthed = !!localStorage.getItem("token");
  if(to.meta.guestOnly && isAuthed) next({name: "home"})
  if (to.meta.requiresAuth && !isAuthed) {
    return next({ name: "login", query: { redirect: to.fullPath } })
  }
  next()
})
export default router;
