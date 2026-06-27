export interface Categoria {
  id: number;
  name: string;
  image: string;
  creationAt?: string;
  updatedAt?: string;
}

export interface Produto {
  id: number;
  title: string;
  price: number;
  description: string;
  images: string[];
  category: Categoria;
  creationAt?: string;
  updatedAt?: string;
}

export interface CredenciaisLogin {
  email: string;
  password: string;
}

export interface RespostaLogin {
  access_token: string;
  refresh_token: string;
}

export interface PerfilUsuario {
  id: number;
  name: string;
  email: string;
  avatar: string;
}
