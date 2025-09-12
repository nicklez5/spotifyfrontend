import {defineStore} from "pinia"
import api from '@/services/api'
export type RegisterDto = {email: string, fullName: string , password: string};
export type UserPublicDto = {id: number; fullName: string, createdAt: Date, playlistCount: number}
export type MeDto = {id: number; fullName: string, email : string, profileImageUrl: string}
export type LoginUserDto = {email: string, password: string}
type Status = 'idle' | 'loading' | 'error' | 'success'
export const useUserStore = defineStore('user', {
  state: () => ({
    users: [] as UserPublicDto[],
    user: null as MeDto | null,
    token: null as string | null,
    byId: {} as Record<number, UserPublicDto>,
    status: "idle" as Status,
    error : null as string | null,
  }),
  getters: {
    getUser: (s) => (userId: number) => s.users[userId],
    userId: s => s.user?.id ?? null,
    isAuthed: s => !!s.token,
  },
  actions: {
    async GetMyInfo(){
      this.status = 'loading';
      this.error = null;
      try{
        const {data} = await api.get('/users/info');
        this.user = data;
        this.status = 'success';
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to fetch own details";
      }
    },
    async login(email: string, password: string){
      this.status = 'loading';
      this.error = null;
      try{
        const {data} = await api.post('/users/login',{
          email: email, password: password
        })
        this.token = data.token;
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to login";
      }
    },
    async logout(){
      this.status = 'loading';
      this.error = null;
      await api.delete('/users/logout')
      this.token = null;
      this.user = null;
    },
    async register(email: string, fullName: string, password: string){
      await api.post<RegisterDto>('/users/signup',{
          email: email, fullName: fullName, password: password
      })
    },
    async getUsers(){
      this.status = 'loading';
      this.error = null;
      try{
        const {data} = await api.get<UserPublicDto[]>('/users/all');
        this.users = data;
        this.byId = Object.fromEntries(data.map(u => [u.id,u]))
        this.status = 'success';
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to fetch own details";
      }
    },
    async updateUser(fullName: string, password: string, email: string){
      this.status = 'loading';
      this.error = null;
      try{
        await api.put('/users/update', {params: { fullName: fullName, password: password, email: email}});
        this.status = 'success';
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to fetch own details";
      }
    },
    

  }
})
