describe('throttledGetDataFromApi', () => {
  test('should create instance with provided base url', async () => {
    await jest.isolateModulesAsync(async () => {
      const createMock = jest.fn();
      const getMock = jest.fn().mockResolvedValue({ data: 'OK' });
      createMock.mockReturnValue({ get: getMock });

      const throttleSpy = jest.fn((fn: unknown) => fn);

      jest.doMock('axios', () => ({
        __esModule: true,
        default: { create: createMock },
      }));
      jest.doMock('lodash', () => ({
        __esModule: true,
        throttle: throttleSpy,
      }));

      const { throttledGetDataFromApi, THROTTLE_TIME } = await import(
        './index'
      );

      expect(throttleSpy).toHaveBeenCalledTimes(1);
      expect(throttleSpy).toHaveBeenCalledWith(
        expect.any(Function),
        THROTTLE_TIME,
      );

      await throttledGetDataFromApi('/posts');

      expect(createMock).toHaveBeenCalledTimes(1);
      expect(createMock).toHaveBeenCalledWith({
        baseURL: 'https://jsonplaceholder.typicode.com',
      });
      expect(getMock).toHaveBeenCalledWith('/posts');
    });
  });

  test('should perform request to correct provided url', async () => {
    await jest.isolateModulesAsync(async () => {
      const createMock = jest.fn();
      const getMock = jest.fn().mockResolvedValue({ data: { ok: true } });
      createMock.mockReturnValue({ get: getMock });

      const throttleSpy = jest.fn((fn: unknown) => fn);

      jest.doMock('axios', () => ({
        __esModule: true,
        default: { create: createMock },
      }));
      jest.doMock('lodash', () => ({
        __esModule: true,
        throttle: throttleSpy,
      }));

      const { throttledGetDataFromApi } = await import('./index');

      await throttledGetDataFromApi('/users/1');

      expect(getMock).toHaveBeenCalledTimes(1);
      expect(getMock).toHaveBeenCalledWith('/users/1');
    });
  });

  test('should return response data', async () => {
    await jest.isolateModulesAsync(async () => {
      const createMock = jest.fn();
      const payload = { id: 7, title: 'hello' };
      const getMock = jest.fn().mockResolvedValue({ data: payload });
      createMock.mockReturnValue({ get: getMock });

      const throttleSpy = jest.fn((fn: unknown) => fn);

      jest.doMock('axios', () => ({
        __esModule: true,
        default: { create: createMock },
      }));
      jest.doMock('lodash', () => ({
        __esModule: true,
        throttle: throttleSpy,
      }));

      const { throttledGetDataFromApi } = await import('./index');

      const result = await throttledGetDataFromApi('/todos/7');
      expect(result).toEqual(payload);
    });
  });
});
