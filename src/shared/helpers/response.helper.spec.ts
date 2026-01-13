import { Test, TestingModule } from '@nestjs/testing';
import { ResponseHelper } from './response.helper';

describe('ResponseHelper', () => {
  let responseHelper: ResponseHelper;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ResponseHelper],
    }).compile();

    responseHelper = module.get<ResponseHelper>(ResponseHelper);
  });

  it('should be defined', () => {
    expect(responseHelper).toBeDefined();
  });

  describe('apiResponse', () => {
    it('should return ApiResponse with data and message', () => {
      const data = { id: 1, name: 'Test' };
      const message = 'Success';

      const result = responseHelper.apiResponse(data, message);

      expect(result).toEqual({
        data,
        message,
      });
    });

    it('should return ApiResponse with null data', () => {
      const data = null;
      const message = 'Deleted successfully';

      const result = responseHelper.apiResponse(data, message);

      expect(result).toEqual({
        data: null,
        message: 'Deleted successfully',
      });
    });

    it('should return ApiResponse with array data', () => {
      const data = [
        { id: 1, name: 'User1' },
        { id: 2, name: 'User2' },
      ];
      const message = 'Success';

      const result = responseHelper.apiResponse(data, message);

      expect(result).toEqual({
        data,
        message,
      });
    });

    it('should return ApiResponse with empty array', () => {
      const data: unknown[] = [];
      const message = 'No records found';

      const result = responseHelper.apiResponse(data, message);

      expect(result).toEqual({
        data: [],
        message: 'No records found',
      });
    });

    it('should return ApiResponse with string data', () => {
      const data = 'simple string';
      const message = 'String response';

      const result = responseHelper.apiResponse(data, message);

      expect(result).toEqual({
        data: 'simple string',
        message: 'String response',
      });
    });

    it('should return ApiResponse with number data', () => {
      const data = 42;
      const message = 'Number response';

      const result = responseHelper.apiResponse(data, message);

      expect(result).toEqual({
        data: 42,
        message: 'Number response',
      });
    });
  });
});
