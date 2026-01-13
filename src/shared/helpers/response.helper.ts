import { Injectable } from '@nestjs/common';
import { ApiResponse } from '../interfaces/api-response.interface';

@Injectable()
export class ResponseHelper {
  apiResponse<T>(data: T, message: string): ApiResponse<T> {
    return {
      data,
      message,
    };
  }
}
