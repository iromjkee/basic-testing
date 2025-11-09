jest.mock('lodash', () => ({ random: jest.fn() }));
import { random } from 'lodash';
import {
  getBankAccount,
  InsufficientFundsError,
  SynchronizationFailedError,
  TransferFailedError,
} from './index';

const rand = random as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
});

describe('BankAccount', () => {
  test('should create account with initial balance', () => {
    const acc = getBankAccount(100);
    expect(acc.getBalance()).toBe(100);
  });

  test('should throw InsufficientFundsError error when withdrawing more than balance', () => {
    const acc = getBankAccount(50);
    expect(() => acc.withdraw(60)).toThrow(InsufficientFundsError);
    expect(() => acc.withdraw(60)).toThrow(
      'Insufficient funds: cannot withdraw more than 50',
    );
  });

  test('should throw error when transferring more than balance', () => {
    const from = getBankAccount(40);
    const to = getBankAccount(0);

    expect(() => from.transfer(100, to)).toThrow(InsufficientFundsError);
  });

  test('should throw error when transferring to the same account', () => {
    const acc = getBankAccount(100);
    expect(() => acc.transfer(10, acc)).toThrow(TransferFailedError);
  });

  test('should deposit money', () => {
    const acc = getBankAccount(10);
    acc.deposit(5);
    expect(acc.getBalance()).toBe(15);
  });

  test('should withdraw money', () => {
    const acc = getBankAccount(10);
    acc.withdraw(4);
    expect(acc.getBalance()).toBe(6);
  });

  test('should transfer money', () => {
    const from = getBankAccount(100);
    const to = getBankAccount(5);
    from.transfer(30, to);
    expect(from.getBalance()).toBe(70);
    expect(to.getBalance()).toBe(35);
  });

  test('fetchBalance should return number in case if request did not failed', async () => {
    rand.mockImplementationOnce(() => 42).mockImplementationOnce(() => 1);

    const acc = getBankAccount(0);
    await expect(acc.fetchBalance()).resolves.toBe(42);
  });

  test('should set new balance if fetchBalance returned number', async () => {
    const acc = getBankAccount(10);
    const spy = jest.spyOn(acc, 'fetchBalance').mockResolvedValue(77);

    await acc.synchronizeBalance();
    expect(acc.getBalance()).toBe(77);
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });

  test('should throw SynchronizationFailedError if fetchBalance returned null', async () => {
    const acc = getBankAccount(10);
    jest.spyOn(acc, 'fetchBalance').mockResolvedValue(null);

    await expect(acc.synchronizeBalance()).rejects.toBeInstanceOf(
      SynchronizationFailedError,
    );
    await expect(acc.synchronizeBalance()).rejects.toThrow(
      'Synchronization failed',
    );
  });
});
