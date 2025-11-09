jest.mock('fs', () => ({
  existsSync: jest.fn(),
}));

jest.mock('fs/promises', () => ({
  readFile: jest.fn(),
}));

jest.mock('path', () => ({
  join: jest.fn((...parts: string[]) => parts.join('/')),
}));

import { existsSync } from 'fs';
import { readFile } from 'fs/promises';
import { join } from 'path';

import {
  readFileAsynchronously,
  doStuffByTimeout,
  doStuffByInterval,
} from './index';

const existsSyncMock = existsSync as jest.Mock;
const readFileMock = readFile as jest.Mock;
const joinMock = join as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
});

describe('doStuffByTimeout', () => {
  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  test('should set timeout with provided callback and timeout', () => {
    const cb = jest.fn();
    const spy = jest.spyOn(global, 'setTimeout');

    doStuffByTimeout(cb, 1500);

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(cb, 1500);
  });

  test('should call callback only after timeout', () => {
    const cb = jest.fn();

    doStuffByTimeout(cb, 1000);

    jest.advanceTimersByTime(999);
    expect(cb).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(cb).toHaveBeenCalledTimes(1);
  });
});

describe('doStuffByInterval', () => {
  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  test('should set interval with provided callback and timeout', () => {
    const cb = jest.fn();
    const spy = jest.spyOn(global, 'setInterval');

    doStuffByInterval(cb, 200);

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(cb, 200);
  });

  test('should call callback multiple times after multiple intervals', () => {
    const cb = jest.fn();

    doStuffByInterval(cb, 300);

    jest.advanceTimersByTime(900);
    expect(cb).toHaveBeenCalledTimes(3);

    jest.advanceTimersByTime(300);
    expect(cb).toHaveBeenCalledTimes(4);
  });
});

describe('readFileAsynchronously', () => {
  test('should call join with pathToFile', async () => {
    existsSyncMock.mockReturnValue(false);

    const pathToFile = 'my-folder/data.txt';
    await readFileAsynchronously(pathToFile);

    expect(joinMock).toHaveBeenCalledTimes(1);
    expect(joinMock.mock.calls[0][1]).toBe(pathToFile);
  });

  test('should return null if file does not exist', async () => {
    existsSyncMock.mockReturnValue(false);

    const result = await readFileAsynchronously('missing.txt');
    expect(result).toBeNull();

    expect(readFileMock).not.toHaveBeenCalled();
  });

  test('should return file content if file exists', async () => {
    existsSyncMock.mockReturnValue(true);
    readFileMock.mockResolvedValue(Buffer.from('hello world'));
    joinMock.mockReturnValue('/FAKE/FULL/PATH');

    const result = await readFileAsynchronously('present.txt');

    expect(result).toBe('hello world');
    expect(joinMock).toHaveBeenCalledTimes(1);
    expect(readFileMock).toHaveBeenCalledTimes(1);
    expect(readFileMock).toHaveBeenCalledWith('/FAKE/FULL/PATH');
  });
});
