import { faker } from '@faker-js/faker';

export const generateFakeUser = (username: string, password: string) => ({
  id: faker.string.uuid(),
  username,
  password,
  session: faker.string.uuid(),
});

export const generateFakeChannels = () => [
  { id: faker.string.uuid(), name: 'general' },
  { id: faker.string.uuid(), name: 'random' },
  { id: faker.string.uuid(), name: 'tech-talk' },
  { id: faker.string.uuid(), name: 'announcements' },
  { id: faker.string.uuid(), name: 'off-topic' },
];

export const generateFakeMessages = (count: number = 10) => {
  return Array.from({ length: count }, () => ({
    id: faker.string.uuid(),
    author: {
      id: faker.string.uuid(),
      username: faker.internet.username(),
    },
    timestamp: faker.date.recent({ days: 2 }).toISOString(),
    message: faker.lorem.sentence({ min: 5, max: 15 }),
  })).sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
  );
};

export const generateFakeMessage = (
  username: string,
  userId: string,
  text: string,
) => ({
  id: faker.string.uuid(),
  author: {
    id: userId,
    username,
  },
  timestamp: new Date().toISOString(),
  message: text,
});
