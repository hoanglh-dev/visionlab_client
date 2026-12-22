import axiosInstance from './customize-axios';

export interface Product {
  id: string;
  slug?: string | null;
  title: string;
  productUrl: string;
  description: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ProductCreateDto {
  title: string;
  productUrl: string;
  description: string;
}

export interface ProductUpdateDto {
  title: string;
  productUrl: string;
  description: string;
}

export const getProducts = async () => {
    const response = await axiosInstance.get('/product');
    return response.data;
}

export const getProductById = async (id: string) => {
    const response = await axiosInstance.get(`/product/${id}`);
    return response.data;
}

export const createProduct = async (product: ProductCreateDto) => {
    const response = await axiosInstance.post('/product', product);
    return response.data;
}

export const updateProduct = async (id: string, product: ProductUpdateDto) => {
    const response = await axiosInstance.put(`/product/${id}`, product);
    return response.data;
}

export const deleteProduct = async (id: string) => {
    const response = await axiosInstance.delete(`/product/${id}`);
    return response.data;
}


