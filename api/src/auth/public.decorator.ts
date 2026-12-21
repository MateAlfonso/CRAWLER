import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

// Marca un endpoint que no requiere sesión (por defecto todos la requieren).
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
