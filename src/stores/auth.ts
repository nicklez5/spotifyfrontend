import { ref } from "vue";
export const token = ref<string | null>(localStorage.getItem("token"));

export function setToken(t: string | null) {
  token.value = t;
  if (t) localStorage.setItem('token', t);
  else    localStorage.removeItem('token');
}
