import { faker } from '@faker-js/faker';
import { AxiosRequestConfig } from 'axios';
import { ApiResponse, Channel, LoginResponseData, Message } from '../types/api';
import {
  generateFakeChannels,
  generateFakeMessage,
  generateFakeMessages,
  generateFakeUser,
} from './storage';

export function handleMockResponse(
  config: AxiosRequestConfig<any>,
): ApiResponse<
  LoginResponseData | Channel[] | Channel | Message[] | Message
> | null {
  const response = {
    data: null,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  };
  const url = response.config.url || '';
  const method = response.config.method?.toUpperCase();

  console.log('mocking API response:', method, url);

  if (/^user\/login\/?$/.test(url) && method === 'POST') {
    const data =
      typeof response.config.data === 'string'
        ? JSON.parse(response.config.data)
        : response.config.data || {};
    const { username } = data;
    const user = generateFakeUser(username, 'fake-password');

    return {
      status: 'success',
      data: {
        session: user.session,
        isNew: true,
        id: user.id,
        username: user.username,
      },
    } satisfies ApiResponse<LoginResponseData>;
  }

  if (/^channels\/create\/?$/.test(url) && method === 'POST') {
    const data =
      typeof response.config.data === 'string'
        ? JSON.parse(response.config.data)
        : response.config.data || {};
    const { name } = data;

    return {
      status: 'success',
      data: {
        id: faker.string.uuid(),
        name,
      },
    } satisfies ApiResponse<Channel>;
  }

  if (/^channels\/?$/.test(url) && method === 'GET') {
    return {
      status: 'success',
      data: generateFakeChannels(),
    } satisfies ApiResponse<Channel[]>;
  }

  if (/^messages\/create\/?$/.test(url) && method === 'POST') {
    const data =
      typeof response.config.data === 'string'
        ? JSON.parse(response.config.data)
        : response.config.data || {};
    const { message } = data;

    const fakeMessage = generateFakeMessage(
      faker.internet.username(),
      faker.string.uuid(),
      message,
    );

    return {
      status: 'success',
      data: fakeMessage,
    } satisfies ApiResponse<Message>;
  }

  // handle query params like messages?channel=...
  if (/^messages\/?(\?.*)?$/.test(url) && method === 'GET') {
    const count = faker.number.int({ min: 5, max: 10 });
    const messages = generateFakeMessages(count);

    return {
      status: 'success',
      data: messages,
    } satisfies ApiResponse<Message[]>;
  }

  return null;
}
