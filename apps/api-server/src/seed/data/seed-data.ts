import * as bcrypt from 'bcrypt';

interface SeedPhoto {
  position: number;
  url: string;
}

interface SeedUser {
  email: string;
  fullName: string;
  password: string;
  role?: string;
  isActive?: boolean;
  interests: string[];
  photos: SeedPhoto[];
}

interface SeedData {
  users: SeedUser[];
}

export const initialData: SeedData = {
  users: [
    {
      email: 'ana@test.com',
      fullName: 'Ana García',
      password: bcrypt.hashSync('Test1234', 10),
      role: 'user',
      isActive: true,
      interests: ['cine', 'música', 'senderismo'],
      photos: [
        {
          position: 1,
          url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800&h=1000&fit=crop',
        },
        {
          position: 2,
          url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=800&h=1000&fit=crop',
        },
      ],
    },
    {
      email: 'maria@test.com',
      fullName: 'María López',
      password: bcrypt.hashSync('Test1234', 10),
      role: 'user',
      isActive: true,
      interests: ['viajes', 'fotografía', 'gastronomía'],
      photos: [
        {
          position: 1,
          url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&h=1000&fit=crop',
        },
        {
          position: 2,
          url: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=800&h=1000&fit=crop',
        },
      ],
    },
    {
      email: 'carlos@test.com',
      fullName: 'Carlos Martínez',
      password: bcrypt.hashSync('Test1234', 10),
      role: 'user',
      isActive: true,
      interests: ['deportes', 'música', 'videojuegos'],
      photos: [
        {
          position: 1,
          url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=1000&fit=crop',
        },
        {
          position: 2,
          url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&h=1000&fit=crop',
        },
      ],
    },
    {
      email: 'lucia@test.com',
      fullName: 'Lucía Fernández',
      password: bcrypt.hashSync('Test1234', 10),
      role: 'user',
      isActive: true,
      interests: ['lectura', 'arte', 'naturaleza'],
      photos: [
        {
          position: 1,
          url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&h=1000&fit=crop',
        },
        {
          position: 2,
          url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800&h=1000&fit=crop',
        },
      ],
    },
    {
      email: 'javier@test.com',
      fullName: 'Javier Rodríguez',
      password: bcrypt.hashSync('Test1234', 10),
      role: 'user',
      isActive: true,
      interests: ['cine', 'deportes', 'viajes'],
      photos: [
        {
          position: 1,
          url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=800&h=1000&fit=crop',
        },
        {
          position: 2,
          url: 'https://images.unsplash.com/photo-1463453091185-61582044d556?w=800&h=1000&fit=crop',
        },
      ],
    },
  ],
};
