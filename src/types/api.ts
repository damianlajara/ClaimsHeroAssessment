export interface ApiSuccessResponse<T> {
  status: 'success';
  data: T;
}

export interface ApiErrorResponse {
  status: 'error';
  code: string;
  message: string;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface User {
  id: string;
  username: string;
}

export interface LoginRequestBody {
  username: string;
  password: string;
}

export interface LoginResponseData {
  session: string;
  isNew: boolean;
  id: string;
  username: string;
}

export interface Channel {
  id: string;
  name: string;
}

export interface CreateChannelRequestBody {
  name: string;
}

export interface Message {
  id: string;
  author: {
    id: string;
    username: string;
  };
  timestamp: string;
  message: string;
}

export interface GetMessagesParams {
  channel: string;
  before?: string;
  after?: string;
}

export interface CreateMessageRequestBody {
  channel: string;
  message: string;
}
