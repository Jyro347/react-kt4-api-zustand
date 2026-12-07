// TypeScript-интерфейсы соответствуют Pydantic-схемам FastAPI (ProductOut / ProductCreate)
export interface Product {
  id: number;
  title: string;
  category: string;
  price: number;
  in_stock: boolean;
  description: string;
}

export interface ProductCreatePayload {
  title: string;
  category: string;
  price: number;
  in_stock: boolean;
  description: string;
}

// Дискриминированный union, исключающий невозможные комбинации loading/error/data
export type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; data: T };
