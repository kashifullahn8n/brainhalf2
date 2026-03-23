import axios from '../lib/axios';
import { API_URL } from '../config';

const BLOG_API = `${API_URL}/blogs`;
const ADMIN_BLOG_API = `${API_URL}/admin-blog`;

export const blogService = {
  // Public
  getBlogs: (page = 0, limit = 10, search = '', category = '') => 
    axios.get(`${BLOG_API}/?skip=${page * limit}&limit=${limit}&q=${search}&category=${category}`),
  
  getBlogBySlug: (slug: string) => 
    axios.get(`${BLOG_API}/${slug}`),

  getRelated: (id: number) => 
    axios.get(`${BLOG_API}/related/${id}`),

  // Admin
  adminList: () => 
    axios.get(`${ADMIN_BLOG_API}/all`),

  createBlog: (data: any) => 
    axios.post(`${ADMIN_BLOG_API}/`, data),

  updateBlog: (id: number, data: any) => 
    axios.put(`${ADMIN_BLOG_API}/${id}`, data),

  deleteBlog: (id: number) => 
    axios.delete(`${ADMIN_BLOG_API}/${id}`),

  uploadMedia: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return axios.post(`${ADMIN_BLOG_API}/upload-media`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  getUsers: (page = 0, limit = 20, search = '') =>
    axios.get(`${ADMIN_BLOG_API}/users?skip=${page * limit}&limit=${limit}&search=${search}`)
};
