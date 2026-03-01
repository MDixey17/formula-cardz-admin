export type Parallel = {
  name: string;
  imageUrl: string;
  isOneOfOne: boolean;
  isOneOfOneFound: boolean;
};

export type OneOfOneCard = {
  id: string;
  year: number;
  setName: string;
  cardNumber: string;
  driverName: string;
  constructorName: string;
  rookieCard: boolean;
  parallels: Parallel[];
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  email: string;
  username: string;
  id: string;
  hasPremium: boolean;
  profileImageUrl: string;
  favoriteDrivers: string[];
  favoriteConstructors: string[];
  token: string;
};

export type DropFormData = {
  productName: string;
  releaseDate: string;
  description: string;
  manufacturer: string;
  imageUrl: string;
};

export type UpdateOneOfOneRequest = {
  cardId: string;
  parallelName: string;
  newStatus: boolean;
};
